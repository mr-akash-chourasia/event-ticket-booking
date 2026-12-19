import { Router } from 'express';
import { processWebhook, verifyWebhookSignature } from '../services/payment.js';
import { BookingError } from '../services/booking.js';

const router = Router();

router.post('/', async (request, response, next) => {
  if (!verifyWebhookSignature(request.body, request.get('X-Razorpay-Signature'))) return response.status(400).json({ error: { code: 'INVALID_SIGNATURE', message: 'Invalid webhook signature' } });
  const eventId = request.get('X-Razorpay-Event-Id');
  if (!eventId || eventId.length > 150) return response.status(400).json({ error: { code: 'INVALID_EVENT', message: 'Missing webhook event ID' } });
  let payload;
  try { payload = JSON.parse(request.body.toString('utf8')); } catch { return response.status(400).json({ error: { code: 'INVALID_EVENT', message: 'Invalid webhook payload' } }); }
  if (typeof payload?.event !== 'string') return response.status(400).json({ error: { code: 'INVALID_EVENT', message: 'Invalid webhook payload' } });
  try {
    await processWebhook(eventId, payload);
    response.status(200).json({ received: true });
  } catch (error) {
    if (error instanceof BookingError) return response.status(error.status).json({ error: { code: error.code, message: error.message } });
    next(error);
  }
});

export default router;
