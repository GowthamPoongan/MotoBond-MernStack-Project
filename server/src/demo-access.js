import { requireDatabase } from './db.js';

export function demoAccessEnabled() {
  return true;
}

export function requireDemoAccess(req, res, next) {
  return requireDatabase(req, res, next);
}
