import jwt from 'jsonwebtoken';
import Admin from '../models/Admin.js';
import { connectDb } from '../config/db.js';

export async function requireAdmin(request, response, next) {
  const token = request.cookies?.holamigoss_admin;
  if (!token || !process.env.JWT_SECRET) {
    return response.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Admin login required' } });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
    await connectDb();
    const admin = await Admin.findById(payload.sub);
    if (!admin?.isActive) {
      return response.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Admin login required' } });
    }
    request.admin = admin;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError' || error.name === 'CastError') {
      return response.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Admin login required' } });
    }
    next(error);
  }
}
