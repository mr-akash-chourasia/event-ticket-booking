import 'dotenv/config';
import bcrypt from 'bcryptjs';
import Admin from '../src/models/Admin.js';
import { connectDb } from '../src/config/db.js';

const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD;

if (!email || !password || password.length < 12) {
  throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD (at least 12 characters) before provisioning');
}

await connectDb();
if (await Admin.exists({ email })) {
  throw new Error('An admin with this email already exists');
}

await Admin.create({ email, name: 'Owner', passwordHash: await bcrypt.hash(password, 12) });
console.log('Holamigoss admin provisioned');
process.exit(0);
