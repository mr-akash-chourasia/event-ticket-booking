import { Router } from 'express';
import mongoose from 'mongoose';
import { rateLimit } from 'express-rate-limit';
import { BookingError, getBooking } from '../services/booking.js';
import { createPaymentOrder, reconcilePayment } from '../services/payment.js';

const router = Router();
const paymentLimit = rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: 'draft-7', legacyHeaders: false });

async function authorizedBooking(request) {
  const id = request.body?.bookingId;
  const token = request.get('Authorization')?.match(/^Bearer ([A-Za-z0-9_-]+)$/)?.[1];
<<<<<<< Updated upstream
  if (!mongoose.isValidObjectId(id) || !token) throw new BookingError(401, 'UNAUTHORIZED', 'Booking access token required');
  return getBooking(id, token);
=======
  if (!mongoose.isValidObjectId(id) || (!token && !request.customer)) throw new BookingError(401, 'UNAUTHORIZED', 'Booking access required');
  return getBooking(id, token, request.customer?.id);
>>>>>>> Stashed changes
}

function handleError(error, response, next) {
  if (error instanceof BookingError) return response.status(error.status).json({ error: { code: error.code, message: error.message } });
  next(error);
}

router.post('/orders', paymentLimit, async (request, response, next) => {
  try {
    const booking = await authorizedBooking(request);
    response.json({ data: await createPaymentOrder(booking.id) });
  } catch (error) { handleError(error, response, next); }
});

router.post('/reconcile', paymentLimit, async (request, response, next) => {
  try {
    const booking = await authorizedBooking(request);
    const { orderId, paymentId, signature } = request.body || {};
    if (typeof orderId !== 'string' || typeof paymentId !== 'string' || typeof signature !== 'string') throw new BookingError(400, 'INVALID_PAYMENT', 'Payment details are required');
    response.json({ data: { status: await reconcilePayment(booking.id, orderId, paymentId, signature) } });
  } catch (error) { handleError(error, response, next); }
});

export default router;
