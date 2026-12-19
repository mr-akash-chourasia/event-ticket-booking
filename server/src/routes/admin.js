import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { rateLimit } from 'express-rate-limit';
import Admin from '../models/Admin.js';
import { connectDb } from '../config/db.js';
import { requireAdmin } from '../middleware/requireAdmin.js';
import { getDashboard } from '../services/dashboard.js';
import eventRoutes from './events.js';
import mongoose from 'mongoose';
import { checkInTicket } from '../services/checkIn.js';
import adminRecordsRoutes from './adminRecords.js';

const router = Router();
const cookieName = 'holamigoss_admin';
const isProduction = process.env.NODE_ENV === 'production';
const sameSite = process.env.COOKIE_SAME_SITE === 'none' ? 'none' : 'lax';
const cookieOptions = { httpOnly: true, secure: isProduction || sameSite === 'none', sameSite, path: '/api/v1/admin' };
const loginLimit = rateLimit({ windowMs: 15 * 60 * 1000, limit: 5, standardHeaders: 'draft-7', legacyHeaders: false, message: { error: { code: 'RATE_LIMITED', message: 'Try again later' } } });
const scanLimit = rateLimit({ windowMs: 60 * 1000, limit: 120, standardHeaders: 'draft-7', legacyHeaders: false });

router.post('/login', loginLimit, async (request, response, next) => {
  const { email, password } = request.body || {};
  if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password || email.length > 254 || password.length > 1024) {
    return response.status(400).json({ error: { code: 'INVALID_INPUT', message: 'Email and password are required' } });
  }

  try {
    if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is not configured');
    await connectDb();
    const admin = await Admin.findOne({ email: email.trim().toLowerCase(), isActive: true }).select('+passwordHash');
    const valid = admin && await bcrypt.compare(password, admin.passwordHash);
    if (!valid) {
      return response.status(401).json({ error: { code: 'INVALID_CREDENTIALS', message: 'Invalid email or password' } });
    }
    const token = jwt.sign({}, process.env.JWT_SECRET, { subject: admin.id, expiresIn: '2h', algorithm: 'HS256' });
    response.cookie(cookieName, token, { ...cookieOptions, maxAge: 2 * 60 * 60 * 1000 });
    response.json({ data: { id: admin.id, name: admin.name, email: admin.email } });
  } catch (error) {
    next(error);
  }
});

router.get('/me', requireAdmin, (request, response) => {
  const { id, name, email } = request.admin;
  response.json({ data: { id, name, email } });
});

router.get('/dashboard', requireAdmin, async (request, response, next) => {
  const days = Number(request.query.days ?? 30);
  if (![7, 30, 90].includes(days)) {
    return response.status(400).json({ error: { code: 'INVALID_RANGE', message: 'Choose 7, 30, or 90 days' } });
  }
  try {
    response.json({ data: await getDashboard(days) });
  } catch (error) {
    next(error);
  }
});

router.use('/events', requireAdmin, eventRoutes);

router.post('/check-ins', requireAdmin, scanLimit, async (request, response, next) => {
  const { qrToken, eventId } = request.body || {};
  if (!mongoose.isValidObjectId(eventId) || typeof qrToken !== 'string' || qrToken.length > 200) return response.status(400).json({ error: { code: 'INVALID_SCAN', message: 'Select an event and scan a ticket' } });
  try { response.json({ data: await checkInTicket(qrToken.trim(), eventId) }); }
  catch (error) { next(error); }
});

router.use('/', requireAdmin, adminRecordsRoutes);

router.post('/logout', requireAdmin, (request, response) => {
  response.clearCookie(cookieName, cookieOptions);
  response.status(204).end();
});

export default router;
