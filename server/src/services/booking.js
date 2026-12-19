import { createHash, createHmac } from 'node:crypto';
import mongoose from 'mongoose';
import Booking from '../models/Booking.js';
import Event from '../models/Event.js';
import TicketType from '../models/TicketType.js';
import { connectDb } from '../config/db.js';

const holdMinutes = 15;
const hash = (value) => createHash('sha256').update(value).digest('hex');

export class BookingError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

function accessTokenFor(key) {
  if (!process.env.BOOKING_TOKEN_SECRET) throw new Error('BOOKING_TOKEN_SECRET is not configured');
  return createHmac('sha256', process.env.BOOKING_TOKEN_SECRET).update(`booking-access:${key}`).digest('base64url');
}

function publicBooking(booking) {
  return {
    id: booking.id,
    eventId: String(booking.eventId),
    customerName: booking.customerName,
    mobile: booking.mobile,
    address: booking.address,
    items: booking.items.map((item) => ({ ticketTypeId: String(item.ticketTypeId), quantity: item.quantity, unitPricePaise: item.unitPricePaise })),
    amountPaise: booking.amountPaise,
    status: booking.status,
    expiresAt: booking.expiresAt,
    createdAt: booking.createdAt,
  };
}

export async function expireBooking(id) {
  const due = await Booking.exists({ _id: id, status: { $in: ['reserved', 'payment_pending'] }, expiresAt: { $lte: new Date() } });
  if (!due) return false;
  const session = await mongoose.startSession();
  let expired = false;
  try {
    await session.withTransaction(async () => {
      const booking = await Booking.findOneAndUpdate(
        { _id: id, status: { $in: ['reserved', 'payment_pending'] }, expiresAt: { $lte: new Date() } },
        { $set: { status: 'expired' } },
        { new: true, session },
      );
      if (!booking) return;
      for (const item of booking.items) {
        await TicketType.updateOne({ _id: item.ticketTypeId }, { $inc: { reserved: -item.quantity } }, { session });
      }
      expired = true;
    });
  } finally {
    await session.endSession();
  }
  return expired;
}

export async function expireExpiredBookings(limit = 100, eventId) {
  await connectDb();
  const expired = await Booking.find({ status: { $in: ['reserved', 'payment_pending'] }, expiresAt: { $lte: new Date() }, ...(eventId ? { eventId } : {}) }).select('_id').limit(limit);
  let count = 0;
  for (const booking of expired) if (await expireBooking(booking.id)) count += 1;
  return count;
}

<<<<<<< Updated upstream
export async function createBooking(body, idempotencyKey) {
=======
export async function createBooking(body, idempotencyKey, customerId = null) {
>>>>>>> Stashed changes
  await connectDb();
  const normalized = {
    eventId: body.eventId,
    customerName: body.customerName.trim(),
    mobile: body.mobile.trim(),
    address: body.address.trim(),
    items: body.items.map(({ ticketTypeId, quantity }) => ({ ticketTypeId, quantity })).sort((a, b) => a.ticketTypeId.localeCompare(b.ticketTypeId)),
  };
  const requestKeyHash = hash(idempotencyKey);
<<<<<<< Updated upstream
  const requestHash = hash(JSON.stringify(normalized));
=======
  const requestHash = hash(JSON.stringify({ ...normalized, customerId }));
>>>>>>> Stashed changes
  const accessToken = accessTokenFor(idempotencyKey);
  const existing = await Booking.findOne({ requestKeyHash });
  if (existing) {
    if (existing.requestHash !== requestHash) throw new BookingError(409, 'IDEMPOTENCY_CONFLICT', 'This request key was used for a different booking');
    return { ...publicBooking(existing), accessToken };
  }

  await expireExpiredBookings(100, body.eventId);
  const session = await mongoose.startSession();
  let booking;
  try {
    await session.withTransaction(async () => {
      const now = new Date();
      const event = await Event.findOne({ _id: body.eventId, status: 'published', deletedAt: null }).session(session);
      if (!event || now < event.salesStartAt || now >= event.salesEndAt || now >= event.startsAt) throw new BookingError(409, 'SALES_CLOSED', 'Tickets are not on sale');

      const types = await TicketType.find({ _id: { $in: normalized.items.map((item) => item.ticketTypeId) }, eventId: event.id, isActive: true }).session(session);
      if (types.length !== normalized.items.length) throw new BookingError(400, 'INVALID_TICKET_TYPE', 'Ticket type is unavailable');
      const typeById = new Map(types.map((type) => [type.id, type]));
      const items = [];
      for (const item of normalized.items) {
        const type = typeById.get(item.ticketTypeId);
        const updated = await TicketType.findOneAndUpdate(
          { _id: type.id, eventId: event.id, isActive: true, $expr: { $gte: [{ $subtract: ['$capacity', { $add: ['$sold', '$reserved'] }] }, item.quantity] } },
          { $inc: { reserved: item.quantity } },
          { session, new: true },
        );
        if (!updated) throw new BookingError(409, 'SOLD_OUT', 'Requested tickets are unavailable');
        items.push({ ticketTypeId: type.id, quantity: item.quantity, unitPricePaise: type.pricePaise });
      }
      const amountPaise = items.reduce((total, item) => total + item.quantity * item.unitPricePaise, 0);
      if (!Number.isSafeInteger(amountPaise)) throw new BookingError(400, 'INVALID_AMOUNT', 'Booking amount is too large');
<<<<<<< Updated upstream
      [booking] = await Booking.create([{ ...normalized, items, amountPaise, status: 'reserved', expiresAt: new Date(now.getTime() + holdMinutes * 60000), accessTokenHash: hash(accessToken), requestKeyHash, requestHash }], { session });
=======
      [booking] = await Booking.create([{ ...normalized, customerId, items, amountPaise, status: 'reserved', expiresAt: new Date(now.getTime() + holdMinutes * 60000), accessTokenHash: hash(accessToken), requestKeyHash, requestHash }], { session });
>>>>>>> Stashed changes
    });
  } catch (error) {
    if (error.code === 11000) {
      const duplicate = await Booking.findOne({ requestKeyHash });
      if (duplicate?.requestHash === requestHash) return { ...publicBooking(duplicate), accessToken };
    }
    throw error;
  } finally {
    await session.endSession();
  }
  return { ...publicBooking(booking), accessToken };
}

<<<<<<< Updated upstream
export async function getBooking(id, accessToken) {
  await connectDb();
  await expireBooking(id);
  const booking = await Booking.findOne({ _id: id, accessTokenHash: hash(accessToken) });
=======
export async function getBooking(id, accessToken, customerId = null) {
  await connectDb();
  await expireBooking(id);
  const access = accessToken ? [{ accessTokenHash: hash(accessToken) }] : [];
  if (customerId) access.push({ customerId });
  if (!access.length) throw new BookingError(401, 'UNAUTHORIZED', 'Booking access required');
  const booking = await Booking.findOne({ _id: id, $or: access });
>>>>>>> Stashed changes
  if (!booking) throw new BookingError(404, 'NOT_FOUND', 'Booking not found');
  return publicBooking(booking);
}
