import jwt from 'jsonwebtoken';
import Customer from '../models/Customer.js';
import { connectDb } from '../config/db.js';

export async function customerSession(request, _response, next) {
  const token = request.cookies?.holamigoss_customer;
  if (!token || !process.env.JWT_SECRET) return next();
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'], audience: 'holamigoss-customer' });
    await connectDb();
    request.customer = await Customer.findOne({ _id: payload.sub, isActive: true });
  } catch (error) {
    if (!['JsonWebTokenError', 'TokenExpiredError', 'CastError'].includes(error.name)) return next(error);
  }
  next();
}

export function requireCustomer(request, response, next) {
  if (!request.customer) return response.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Customer login required' } });
  next();
}
