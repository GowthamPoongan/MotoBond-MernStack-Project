import { randomUUID } from 'node:crypto';
import { Router } from 'express';
import { body } from 'express-validator';
import { rateLimit } from 'express-rate-limit';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { config } from './config.js';
import { requireDatabase } from './db.js';
import { Session, User } from './models.js';
import { fail, valid } from './validation.js';

const cookieName = config.production ? '__Host-motobond_session' : 'motobond_session';
const cookie = { httpOnly: true, secure: config.production, sameSite: 'strict', path: '/' };
const duration = 8 * 60 * 60;
const issuer = 'motobond-industries';
const audience = 'motobond-portals';
const dummyHash = await bcrypt.hash(randomUUID(), 12);

function tokenPayload(req) {
  const value = req.cookies[cookieName];
  if (!value || Buffer.byteLength(config.secret) < 32) return null;
  try {
    return jwt.verify(value, config.secret, { algorithms: ['HS256'], issuer, audience });
  } catch {
    return null;
  }
}

export async function authenticate(req, _res, next) {
  const payload = tokenPayload(req);
  if (!payload || !payload.sub || !payload.jti) fail(401, 'Sign in to continue.');
  const session = await Session.exists({ tokenId: payload.jti, userId: payload.sub, expiresAt: { $gt: new Date() } });
  if (!session) fail(401, 'Your session has ended. Sign in to continue.');
  const user = await User.findOne({ _id: payload.sub, status: 'active' }).select('name email employeeId role').lean();
  if (!user) fail(401, 'Your session has ended. Sign in to continue.');
  req.user = user;
  next();
}

export function authorise(role) {
  return (req, _res, next) => {
    if (req.user.role !== role) fail(403, 'This account cannot access this portal.');
    next();
  };
}

export const auth = Router();
auth.post('/login',
  rateLimit({ windowMs: 15 * 60 * 1000, limit: 12, standardHeaders: 'draft-8', legacyHeaders: false, message: { message: 'Too many sign-in attempts. Try again later.' } }),
  requireDatabase,
  body('email').isString().bail().trim().isEmail().isLength({ max: 254 }).withMessage('Enter a valid email address.').toLowerCase(),
  body('password').isString().bail().custom(value => Buffer.byteLength(value) >= 1 && Buffer.byteLength(value) <= 72).withMessage('Enter a valid password.'),
  body('role').isIn(['admin', 'employee']).withMessage('Select a valid portal.'),
  valid,
  async (req, res) => {
    if (Buffer.byteLength(config.secret) < 32) fail(503, 'Sign-in has not been configured.');
    const { email, password, role } = req.input;
    const user = await User.findOne({ email }).select('+passwordHash');
    const matching = await bcrypt.compare(password, user?.passwordHash || dummyHash);
    if (!matching || user?.status !== 'active' || user.role !== role) fail(401, 'Email or password is incorrect for this portal.');

    const previous = tokenPayload(req);
    if (previous?.jti) await Session.deleteOne({ tokenId: previous.jti });
    const tokenId = randomUUID();
    await Session.create({ tokenId, userId: user.id, expiresAt: new Date(Date.now() + duration * 1000) });
    const value = jwt.sign({}, config.secret, { subject: user.id, jwtid: tokenId, issuer, audience, expiresIn: duration, algorithm: 'HS256' });
    res.cookie(cookieName, value, { ...cookie, maxAge: duration * 1000 });
    res.json({ user: { name: user.name, email: user.email, role: user.role, employeeId: user.employeeId } });
  }
);
auth.get('/me', requireDatabase, authenticate, (req, res) => res.json({ user: req.user }));
auth.post('/logout', async (req, res) => {
  const previous = tokenPayload(req);
  if (previous?.jti) {
    // Return an error if a signed-in session cannot be revoked.
    await Session.deleteOne({ tokenId: previous.jti });
  }
  res.clearCookie(cookieName, cookie).json({ ok: true });
});
