import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import adminRoutes from './routes/admin.js';
import publicEventRoutes from './routes/publicEvents.js';
import bookingRoutes from './routes/bookings.js';
import expiryRoutes from './routes/expiry.js';
import paymentRoutes from './routes/payments.js';
import razorpayWebhookRoutes from './routes/razorpayWebhook.js';
import { requireAdmin } from './middleware/requireAdmin.js';
<<<<<<< Updated upstream
=======
import { customerSession } from './middleware/customerSession.js';
import customerRoutes from './routes/customers.js';
>>>>>>> Stashed changes

const app = express();

app.set('trust proxy', 1);
app.use(cors({ origin: process.env.CLIENT_ORIGIN, credentials: true }));
app.use('/api/v1/webhooks/razorpay', express.raw({ type: 'application/json', limit: '1mb' }), razorpayWebhookRoutes);
app.use(express.json());
app.use(cookieParser());
<<<<<<< Updated upstream
=======
app.use('/api/v1/customers', customerSession);
app.use('/api/v1/bookings', customerSession);
app.use('/api/v1/payments', customerSession);

app.use(['/api/v1/customers', '/api/v1/bookings', '/api/v1/payments'], (request, response, next) => {
  if (request.method !== 'GET' && request.cookies?.holamigoss_customer && request.headers.origin !== process.env.CLIENT_ORIGIN) return response.status(403).json({ error: { code: 'FORBIDDEN', message: 'Origin not allowed' } });
  next();
});
app.use('/api/v1/customers', customerRoutes);
>>>>>>> Stashed changes

app.use('/api/v1/admin', (request, response, next) => {
  if (request.method !== 'GET' && request.headers.origin !== process.env.CLIENT_ORIGIN) {
    return response.status(403).json({ error: { code: 'FORBIDDEN', message: 'Origin not allowed' } });
  }
  next();
});

app.get('/api/v1/health', (_request, response) => {
  response.json({ status: 'ok' });
});

app.use('/api/v1/events', publicEventRoutes);
app.use('/api/v1/bookings', bookingRoutes);
app.use('/api/v1/payments', paymentRoutes);
app.use('/api/v1/internal', expiryRoutes);
app.use('/api/v1/admin', adminRoutes);
app.use('/api/v1/admin', requireAdmin, (_request, response) => {
  response.status(404).json({ error: { code: 'NOT_FOUND', message: 'Admin page not found' } });
});

app.use((error, _request, response, _next) => {
  console.error(error);
  response.status(500).json({ error: { code: 'SERVER_ERROR', message: 'Something went wrong' } });
});

export default app;
