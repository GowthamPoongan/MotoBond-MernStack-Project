import mongoose from 'mongoose';

const loopback = new Set(['127.0.0.1', 'localhost', '::1', '[::1]', '::ffff:127.0.0.1']);

export function demoAccessEnabled(req) {
  const { NODE_ENV, ENABLE_DEMO_PORTALS, HOST } = process.env;
  if (NODE_ENV === 'production' || ENABLE_DEMO_PORTALS !== 'true'
      || !loopback.has(HOST || '127.0.0.1') || !loopback.has(req.socket.remoteAddress)) return false;

  const { name, readyState } = mongoose.connection;
  if (readyState !== 1) return false;
  const options = mongoose.connection.getClient().options;
  if (options.srvHost || !options.hosts?.length || !options.hosts.every(address => loopback.has(address.host))) return false;
  return name === 'motobond_demo' || (NODE_ENV === 'test'
    && (name === 'browser_demo' || /^motobond_test_[a-f0-9]{32}$/.test(name)));
}

export function requireDemoAccess(req, res, next) {
  if (!demoAccessEnabled(req)) return res.status(403).json({ message: 'Assignment demonstration access is disabled.' });
  next();
}
