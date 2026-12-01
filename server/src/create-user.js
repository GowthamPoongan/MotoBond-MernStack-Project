import bcrypt from 'bcrypt';
import mongoose from 'mongoose';
import { config } from './config.js';
import { connectDatabase } from './db.js';
import { User } from './models.js';

const [role, rawEmail, name, employeeId] = process.argv.slice(2);
const email = rawEmail?.trim().toLowerCase();
const password = process.env.MOTOBOND_NEW_USER_PASSWORD;
if (!['admin', 'employee'].includes(role) || !email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  || !name || name.trim().length < 2 || name.length > 100
  || !password || password.length < 12 || Buffer.byteLength(password) > 72 || !config.database) {
  console.error('Set MONGODB_URI and MOTOBOND_NEW_USER_PASSWORD (12+ characters and at most 72 UTF-8 bytes).');
  console.error('Usage: npm run create-user -- <admin|employee> <email> "<name>" [employee-id]');
  process.exitCode = 1;
} else {
  try {
    await connectDatabase(config.database);
    const passwordHash = await bcrypt.hash(password, 12);
    await User.create({ role, email, name: name.trim(), employeeId, passwordHash });
    console.log('Created ' + role + ' account.');
  } catch (error) {
    console.error(error.code === 11000 ? 'An account with this email already exists.' : 'Could not create the account: ' + error.name);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}
