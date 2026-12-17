import { Router } from 'express';
import { expireExpiredBookings } from '../services/booking.js';

const router = Router();

router.post('/expire-bookings', async (request, response, next) => {
  if (!process.env.CRON_SECRET || request.get('Authorization') !== `Bearer ${process.env.CRON_SECRET}`) return response.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Unauthorized' } });
  try {
    response.json({ data: { expired: await expireExpiredBookings() } });
  } catch (error) { next(error); }
});

export default router;
