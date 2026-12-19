import { createHmac, timingSafeEqual } from 'node:crypto';
import mongoose from 'mongoose';
import Booking from '../models/Booking.js';
import Payment from '../models/Payment.js';
import TicketType from '../models/TicketType.js';
import ProcessedWebhookEvent from '../models/ProcessedWebhookEvent.js';
import Ticket from '../models/Ticket.js';
import { issueTickets } from './ticket.js';
import { BookingError } from './booking.js';
import { connectDb } from '../config/db.js';

function requireRazorpayKeys() {
  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) throw new BookingError(503, 'PAYMENT_UNAVAILABLE', 'Payment is not configured');
}

async function razorpayApi(method, path, body) {
  requireRazorpayKeys();
  let response;
  try {
    response = await fetch(`https://api.razorpay.com/v1${path}`, {
      method,
      headers: { Authorization: `Basic ${Buffer.from(`${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`).toString('base64')}`, 'Content-Type': 'application/json' },
      ...(body ? { body: JSON.stringify(body) } : {}),
      signal: AbortSignal.timeout(10000),
    });
  } catch {
    throw new BookingError(503, 'GATEWAY_UNAVAILABLE', 'Payment gateway is temporarily unavailable');
  }
  if (!response.ok) throw new BookingError(502, 'GATEWAY_ERROR', 'Payment gateway request failed');
  return response.json();
}

function safeSignature(actual, expected) {
  if (typeof actual !== 'string' || !/^[0-9a-f]{64}$/i.test(actual)) return false;
  return timingSafeEqual(Buffer.from(actual, 'hex'), Buffer.from(expected, 'hex'));
}

export function verifyCheckoutSignature(orderId, paymentId, signature) {
  requireRazorpayKeys();
  const expected = createHmac('sha256', process.env.RAZORPAY_KEY_SECRET).update(`${orderId}|${paymentId}`).digest('hex');
  return safeSignature(signature, expected);
}

export function verifyWebhookSignature(rawBody, signature) {
  if (!process.env.RAZORPAY_WEBHOOK_SECRET || !Buffer.isBuffer(rawBody)) return false;
  const expected = createHmac('sha256', process.env.RAZORPAY_WEBHOOK_SECRET).update(rawBody).digest('hex');
  return safeSignature(signature, expected);
}

export async function createPaymentOrder(bookingId) {
  await connectDb();
  const booking = await Booking.findById(bookingId);
  if (!booking || !['reserved', 'payment_pending'].includes(booking.status) || booking.expiresAt <= new Date()) throw new BookingError(409, 'BOOKING_EXPIRED', 'Reservation is no longer payable');
  if (booking.amountPaise <= 0) throw new BookingError(409, 'INVALID_AMOUNT', 'This booking cannot use online payment');
  requireRazorpayKeys();

  let payment = await Payment.findOne({ bookingId });
  if (payment?.providerOrderId) return { keyId: process.env.RAZORPAY_KEY_ID, orderId: payment.providerOrderId, amountPaise: payment.amountPaise, currency: 'INR' };
  if (payment) throw new BookingError(409, 'ORDER_PENDING', 'Payment order is being created; contact support if it does not become available');

  try {
    payment = await Payment.create({ bookingId, amountPaise: booking.amountPaise, status: 'creating' });
  } catch (error) {
    if (error.code === 11000) throw new BookingError(409, 'ORDER_PENDING', 'Payment order is being created');
    throw error;
  }

  let order;
  try {
    order = await razorpayApi('POST', '/orders', { amount: booking.amountPaise, currency: 'INR', receipt: String(booking._id) });
  } catch (error) {
    if (error instanceof BookingError && error.code === 'GATEWAY_ERROR') await Payment.deleteOne({ _id: payment.id, status: 'creating', providerOrderId: { $exists: false } });
    throw error;
  }
  if (!order.id || order.amount !== booking.amountPaise || order.currency !== 'INR') throw new BookingError(502, 'INVALID_GATEWAY_ORDER', 'Payment gateway returned an invalid order');
  payment.providerOrderId = order.id;
  payment.status = 'pending';
  await payment.save();
  await Booking.updateOne({ _id: bookingId, status: 'reserved', expiresAt: { $gt: new Date() } }, { $set: { status: 'payment_pending', paymentId: payment.id } });
  return { keyId: process.env.RAZORPAY_KEY_ID, orderId: order.id, amountPaise: booking.amountPaise, currency: 'INR' };
}

function validateGatewayPayment(entity, payment) {
  if (!entity || entity.order_id !== payment.providerOrderId || entity.amount !== payment.amountPaise || entity.currency !== 'INR' || !entity.id) throw new BookingError(409, 'PAYMENT_MISMATCH', 'Gateway payment does not match this booking');
}

async function markRefundRequired(paymentId, bookingId, providerPaymentId) {
  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      const booking = await Booking.findById(bookingId).session(session);
      if (!booking || booking.status === 'paid' || booking.status === 'refunded') return;
      if (['reserved', 'payment_pending'].includes(booking.status)) {
        for (const item of booking.items) {
          await TicketType.updateOne({ _id: item.ticketTypeId, reserved: { $gte: item.quantity } }, { $inc: { reserved: -item.quantity } }, { session });
        }
      }
      await Payment.updateOne({ _id: paymentId, status: { $nin: ['refunded'] } }, { $set: { status: 'refund_required', providerPaymentId, capturedAt: new Date() } }, { session });
      booking.status = 'refund_required';
      await booking.save({ session });
    });
  } finally { await session.endSession(); }
}

export async function applyCapturedPayment(entity) {
  await connectDb();
  if (entity?.status !== 'captured') return 'pending';
  const payment = await Payment.findOne({ providerOrderId: entity.order_id });
  if (!payment) throw new BookingError(404, 'PAYMENT_NOT_FOUND', 'Payment order not found');
  validateGatewayPayment(entity, payment);
  if (payment.providerPaymentId && payment.providerPaymentId !== entity.id) throw new BookingError(409, 'PAYMENT_MISMATCH', 'Payment ID does not match');
  if (payment.status === 'refunded') return 'refunded';
  if (payment.status === 'refund_required') return 'refund_required';

  const session = await mongoose.startSession();
  let outcome = 'paid';
  try {
    await session.withTransaction(async () => {
      const currentPayment = await Payment.findById(payment.id).session(session);
      const booking = await Booking.findById(currentPayment.bookingId).session(session);
      if (!booking) throw new BookingError(404, 'BOOKING_NOT_FOUND', 'Booking not found');
      if (['refunded', 'refund_required'].includes(currentPayment.status)) {
        outcome = currentPayment.status;
        return;
      }
      if (booking.status === 'paid') {
        await issueTickets(booking, session);
        currentPayment.status = currentPayment.refundedPaise > 0 ? 'partially_refunded' : 'captured';
        currentPayment.providerPaymentId = entity.id;
        currentPayment.capturedAt ||= new Date();
        await currentPayment.save({ session });
        return;
      }
      if (booking.status === 'expired') {
        for (const item of booking.items) {
          const updated = await TicketType.updateOne(
            { _id: item.ticketTypeId, $expr: { $gte: [{ $subtract: ['$capacity', { $add: ['$sold', '$reserved'] }] }, item.quantity] } },
            { $inc: { sold: item.quantity } }, { session },
          );
          if (!updated.modifiedCount) throw new BookingError(409, 'REFUND_REQUIRED', 'Late payment has no available inventory');
        }
      } else if (['reserved', 'payment_pending'].includes(booking.status)) {
        for (const item of booking.items) {
          const updated = await TicketType.updateOne({ _id: item.ticketTypeId, reserved: { $gte: item.quantity } }, { $inc: { reserved: -item.quantity, sold: item.quantity } }, { session });
          if (!updated.modifiedCount) throw new BookingError(409, 'REFUND_REQUIRED', 'Reserved inventory is unavailable');
        }
      } else {
        throw new BookingError(409, 'REFUND_REQUIRED', 'Booking can no longer be fulfilled');
      }
      booking.status = 'paid';
      booking.paidAt = new Date();
      await booking.save({ session });
      await issueTickets(booking, session);
      currentPayment.status = currentPayment.refundedPaise > 0 ? 'partially_refunded' : 'captured';
      currentPayment.providerPaymentId = entity.id;
      currentPayment.capturedAt = new Date();
      await currentPayment.save({ session });
    });
  } catch (error) {
    if (error instanceof BookingError && error.code === 'REFUND_REQUIRED') {
      await markRefundRequired(payment.id, payment.bookingId, entity.id);
      outcome = 'refund_required';
    } else throw error;
  } finally { await session.endSession(); }
  return outcome;
}

async function applyFailedPayment(entity) {
  const payment = await Payment.findOne({ providerOrderId: entity?.order_id });
  if (!payment) return;
  validateGatewayPayment(entity, payment);
  await Payment.updateOne({ _id: payment.id, status: { $nin: ['captured', 'refunded', 'refund_required'] } }, { $set: { status: 'failed' } });
}

async function applyRefundedPayment(entity) {
  const payment = await Payment.findOne({ providerOrderId: entity?.order_id });
  if (!payment) return;
  validateGatewayPayment(entity, payment);
  if (payment.providerPaymentId && payment.providerPaymentId !== entity.id) throw new BookingError(409, 'PAYMENT_MISMATCH', 'Refund payment ID does not match');
  const refundedPaise = entity.amount_refunded || 0;
  if (refundedPaise < payment.amountPaise) {
    await Payment.updateOne({ _id: payment.id, status: { $ne: 'refunded' } }, { $set: { status: 'partially_refunded', refundedPaise } });
    return;
  }
  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      const booking = await Booking.findById(payment.bookingId).session(session);
      if (!booking) throw new BookingError(404, 'BOOKING_NOT_FOUND', 'Booking not found');
      if (booking.status === 'refunded') {
        await Payment.updateOne({ _id: payment.id }, { $set: { status: 'refunded', refundedPaise } }, { session });
        return;
      }
      if (booking.status === 'paid') {
        for (const item of booking.items) await TicketType.updateOne({ _id: item.ticketTypeId }, { $inc: { sold: -item.quantity } }, { session });
      } else if (['reserved', 'payment_pending'].includes(booking.status)) {
        for (const item of booking.items) await TicketType.updateOne({ _id: item.ticketTypeId }, { $inc: { reserved: -item.quantity } }, { session });
      }
      booking.status = 'refunded';
      await booking.save({ session });
      await Ticket.updateMany({ bookingId: booking.id }, { $set: { status: 'refunded' } }, { session });
      await Payment.updateOne({ _id: payment.id }, { $set: { status: 'refunded', refundedPaise } }, { session });
    });
  } finally { await session.endSession(); }
}

export async function reconcilePayment(bookingId, orderId, paymentId, signature) {
  await connectDb();
  const payment = await Payment.findOne({ bookingId, providerOrderId: orderId });
  if (!payment || !verifyCheckoutSignature(payment.providerOrderId, paymentId, signature)) throw new BookingError(400, 'INVALID_SIGNATURE', 'Payment verification failed');
  const entity = await razorpayApi('GET', `/payments/${encodeURIComponent(paymentId)}`);
  validateGatewayPayment(entity, payment);
  if (entity.status === 'captured') return applyCapturedPayment(entity);
  if (entity.status === 'failed') await applyFailedPayment(entity);
  return 'pending';
}

export async function processWebhook(eventId, payload) {
  await connectDb();
  if (await ProcessedWebhookEvent.exists({ provider: 'razorpay', eventId })) return;
  let entity = payload?.payload?.payment?.entity;
  if (payload?.event === 'refund.processed') {
    const paymentId = payload?.payload?.refund?.entity?.payment_id;
    if (!paymentId) throw new BookingError(400, 'INVALID_EVENT', 'Refund event has no payment ID');
    entity = await razorpayApi('GET', `/payments/${encodeURIComponent(paymentId)}`);
  }
  if (['payment.captured', 'payment.failed', 'payment.refunded', 'refund.processed'].includes(payload?.event)) {
    if (!entity?.order_id) throw new BookingError(400, 'INVALID_EVENT', 'Payment event has no order ID');
    if (await Payment.exists({ providerOrderId: entity.order_id })) {
      if (payload.event === 'payment.captured') await applyCapturedPayment(entity);
      if (payload.event === 'payment.failed') await applyFailedPayment(entity);
      if (payload.event === 'payment.refunded' || payload.event === 'refund.processed') await applyRefundedPayment(entity);
    }
  }
  try {
    await ProcessedWebhookEvent.create({ provider: 'razorpay', eventId, eventType: payload.event });
  } catch (error) { if (error.code !== 11000) throw error; }
}
