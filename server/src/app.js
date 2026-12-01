import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';
import { config } from './config.js';
import { auth } from './auth.js';
import { adminRoutes, employeeRoutes, publicRoutes } from './resources.js';
import { errorHandler } from './validation.js';

const client = fileURLToPath(new URL('../../client/dist', import.meta.url));
const index = join(client, 'index.html');

export function createApp({ serveClient = true, log = true } = {}) {
  const app = express();
  app.disable('x-powered-by');
  if (config.proxyHops) app.set('trust proxy', config.proxyHops);
  app.use(helmet({ contentSecurityPolicy: { directives: {
    upgradeInsecureRequests: config.production ? [] : null
  } }, strictTransportSecurity: config.production }));
  if (log) app.use(morgan('tiny'));
  app.use('/api', cors({
    origin(origin, callback) { callback(null, Boolean(origin && config.origins.has(origin))); },
    credentials: true
  }));
  app.use('/api', (req, res, next) => {
    res.set('Cache-Control', 'no-store');
    const origin = req.get('Origin');
    if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method) && origin && !config.origins.has(origin)) {
      return res.status(403).json({ message: 'Requests from this origin are not allowed.' });
    }
    next();
  });
  app.use('/api', express.json({ limit: '32kb' }), cookieParser());
  app.get('/api/health', (_req, res) => {
    const ready = mongoose.connection.readyState === 1;
    res.status(ready ? 200 : 503).json({ ok: ready, database: ready ? 'connected' : 'unavailable' });
  });
  app.use('/api/auth', auth);
  app.use('/api/admin', adminRoutes);
  app.use('/api/employee', employeeRoutes);
  app.use('/api', publicRoutes);
  app.use('/api', (_req, res) => res.status(404).json({ message: 'API route not found.' }));

  if (serveClient && existsSync(index)) {
    const homeMarkup = readFileSync(index, 'utf8');
    const productMarkup = homeMarkup.replaceAll('Motobond Industries | Automotive adhesive tapes', 'Products | Motobond Industries')
      .replace(/(<link rel="canonical" href="[^"]+\/)(?=")/, '$1products')
      .replace(/(<meta property="og:url" content="[^"]+\/)(?=")/, '$1products');
    app.use(express.static(client, { index: false, fallthrough: true }));
    app.get(['/', '/products', '/employee', '/admin'], (req, res) => {
      if (req.path === '/employee' || req.path === '/admin') {
        res.set({ 'X-Robots-Tag': 'noindex, nofollow', 'Cache-Control': 'no-store' });
      }
      res.type('html').send(req.path === '/products' ? productMarkup : homeMarkup);
    });
  }
  app.use((_req, res) => res.status(404).send('Page not found.'));
  app.use(errorHandler);
  return app;
}
