import { validationResult, matchedData } from 'express-validator';

export function valid(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const items = errors.array({ onlyFirstError: true });
    return res.status(422).json({
      message: items[0].msg,
      fields: items.map(({ path, msg }) => ({ field: path, message: msg }))
    });
  }
  req.input = matchedData(req, { onlyValidData: true });
  next();
}

export function fail(status, message) {
  throw Object.assign(new Error(message), { status });
}

export function errorHandler(error, _req, res, next) {
  if (res.headersSent) return next(error);
  if (error.code === 11000) return res.status(409).json({ message: 'A record with that identifier already exists.' });
  if (error.name === 'ValidationError') return res.status(422).json({ message: 'A field contains an invalid value.' });
  if (['MongoServerSelectionError','MongooseServerSelectionError','MongoNetworkError','MongoNotConnectedError'].includes(error.name)) return res.status(503).json({message:'The database is unavailable. Retry when the connection is restored.'});
  const status = Number.isInteger(error.status) && error.status >= 400 && error.status < 600 ? error.status : 500;
  if (status >= 500) console.error('Request failed:', error.name, error.code || '',
    error.code === 'INVALID_API_RESPONSE' ? error.message : '');
  const message = status >= 500 ? 'The request could not be completed. Please try again later.'
    : error.type === 'entity.parse.failed' ? 'The request contains invalid JSON.'
    : error.message;
  res.status(status).json({ message });
}
