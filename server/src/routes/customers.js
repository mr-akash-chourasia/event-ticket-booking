import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { rateLimit } from 'express-rate-limit';
import Customer from '../models/Customer.js';
import { connectDb } from '../config/db.js';
import { requireCustomer } from '../middleware/customerSession.js';

const router = Router();
const limit = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: 'draft-7', legacyHeaders: false });
const sameSite = process.env.COOKIE_SAME_SITE === 'none' ? 'none' : 'lax';
const cookieOptions = { httpOnly: true, secure: process.env.NODE_ENV === 'production' || sameSite === 'none', sameSite, path: '/api/v1' };
const emailValid = (value) => typeof value === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) && value.length <= 254;
const publicCustomer = (customer) => ({ id: customer.id, name: customer.name, email: customer.email });

function setSession(response, customer) {
  if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is not configured');
  const token = jwt.sign({}, process.env.JWT_SECRET, { subject: customer.id, audience: 'holamigoss-customer', expiresIn: '7d', algorithm: 'HS256' });
  response.cookie('holamigoss_customer', token, { ...cookieOptions, maxAge: 7 * 24 * 60 * 60 * 1000 });
}

router.get('/me', requireCustomer, (request, response) => response.json({ data: publicCustomer(request.customer) }));

router.post('/lookup', limit, async (request, response, next) => {
  if (!emailValid(request.body?.email)) return response.status(400).json({ error: { code: 'INVALID_EMAIL', message: 'Enter a valid email' } });
  try {
    await connectDb();
    const exists = await Customer.exists({ email: request.body.email.trim().toLowerCase() });
    response.json({ data: { exists: Boolean(exists) } });
  } catch (error) { next(error); }
});

router.post('/signup', limit, async (request, response, next) => {
  const { name, email, password } = request.body || {};
  if (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 100 || !emailValid(email) || typeof password !== 'string' || password.length < 8 || password.length > 128) return response.status(400).json({ error: { code: 'INVALID_INPUT', message: 'Enter a name, valid email and password of at least 8 characters' } });
  try {
    await connectDb();
    const customer = await Customer.create({ name: name.trim(), email: email.trim().toLowerCase(), passwordHash: await bcrypt.hash(password, 12) });
    setSession(response, customer);
    response.status(201).json({ data: publicCustomer(customer) });
  } catch (error) {
    if (error.code === 11000) return response.status(409).json({ error: { code: 'EMAIL_EXISTS', message: 'This email is already registered' } });
    next(error);
  }
});

router.post('/login', limit, async (request, response, next) => {
  const { email, password } = request.body || {};
  if (!emailValid(email) || typeof password !== 'string' || password.length > 128) return response.status(400).json({ error: { code: 'INVALID_INPUT', message: 'Enter a valid email and password' } });
  try {
    await connectDb();
    const customer = await Customer.findOne({ email: email.trim().toLowerCase(), isActive: true }).select('+passwordHash');
    if (!customer || !await bcrypt.compare(password, customer.passwordHash)) return response.status(401).json({ error: { code: 'INVALID_CREDENTIALS', message: 'Invalid email or password' } });
    setSession(response, customer);
    response.json({ data: publicCustomer(customer) });
  } catch (error) { next(error); }
});

router.post('/logout', requireCustomer, (request, response) => {
  response.clearCookie('holamigoss_customer', cookieOptions);
  response.status(204).end();
});

export default router;
