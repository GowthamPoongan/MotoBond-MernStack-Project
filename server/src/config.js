import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';
dotenv.config({ path: fileURLToPath(new URL('../../.env', import.meta.url)), quiet: true });

const port = Number(process.env.PORT || 4000);
const production = process.env.NODE_ENV === 'production';
const publicOrigin = process.env.PUBLIC_SITE_URL ? new URL(process.env.PUBLIC_SITE_URL).origin : '';
const origins = new Set([process.env.CLIENT_ORIGIN || 'http://127.0.0.1:5173', publicOrigin].filter(Boolean).map(value => new URL(value).origin));
if (!production) origins.add('http://127.0.0.1:' + port);
export const config = {
  port, production, origins, publicOrigin,
  host: process.env.HOST || '127.0.0.1',
  database: process.env.MONGODB_URI || '',
  secret: process.env.JWT_SECRET || '',
  proxyHops: Number(process.env.TRUST_PROXY_HOPS || 0)
};

if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('PORT must be an integer from 1 to 65535.');
if (!Number.isInteger(config.proxyHops) || config.proxyHops < 0) throw new Error('TRUST_PROXY_HOPS must be a nonnegative integer.');
if (production && (!config.database || Buffer.byteLength(config.secret) < 32 || !publicOrigin.startsWith('https://'))) {
  throw new Error('Production requires MONGODB_URI, JWT_SECRET with at least 32 bytes, and an HTTPS PUBLIC_SITE_URL.');
}
