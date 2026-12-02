import { createHash } from 'node:crypto';
import { Router } from 'express';
import { body, header, param, query } from 'express-validator';
import { rateLimit } from 'express-rate-limit';
import { defaultContent, enquiryStatuses } from '../../shared/content.js';
import { authenticate, authorise } from './auth.js';
import { requireDatabase } from './db.js';
import { Content, Enquiry, Product } from './models.js';
import { fail, valid } from './validation.js';
import { responses, sendResponse } from './api-responses.js';

const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const listFields = (key, maxLength, image = false) => [
  body(key).optional().isArray({ max: 16 }).withMessage(key + ' must contain at most 16 items.'),
  body(key + '.*').isString().bail().trim().isLength({ min: 1, max: maxLength }).withMessage('Invalid ' + key + ' item.')
    .custom(value => !image || /^\/assets\/(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]+\.(?:webp|png|jpe?g|avif)$/i.test(value))
    .withMessage('Use an approved local image path beginning with /assets/.')
];
const productFields = () => [
  body('name').isString().bail().trim().isLength({ min: 2, max: 140 }).withMessage('Enter a product name.'),
  body('slug').isString().bail().isLength({ max: 150 }).matches(slug).withMessage('Enter a lowercase product slug separated by hyphens.'),
  body('category').isString().bail().trim().isLength({ min: 1, max: 60 }).withMessage('Enter a category.'),
  body('description').isString().bail().trim().isLength({ min: 5, max: 2500 }).withMessage('Enter a product description.'),
  body('status').isIn(['active', 'inactive']).withMessage('Choose an available status.'),
  body('order').optional().isInt({ min: 0, max: 9999 }).toInt().withMessage('Enter a display order between 0 and 9999.'),
  body('color').optional().matches(/^#[0-9a-f]{6}$/i).withMessage('Enter a six-digit color.'),
  ...listFields('applications', 220), ...listFields('specifications', 220), ...listFields('images', 220, true)
];

const enquiryFields = [
  header('idempotency-key').isUUID(4).withMessage('The enquiry request is missing a valid submission identifier.'),
  body('name').isString().bail().trim().isLength({ min: 2, max: 100 }).withMessage('Enter your name.'),
  body('email').isString().bail().trim().isEmail().isLength({ max: 254 }).withMessage('Enter a valid work email.').toLowerCase(),
  body('company').isString().bail().trim().isLength({ min: 2, max: 120 }).withMessage('Enter your company name.'),
  body('phone').optional().isString().bail().trim().if(value => value !== '')
    .matches(/^(?=(?:\D*\d){7,15}\D*$)\+?[\d(). -]{7,30}$/).withMessage('Enter a valid phone number.'),
  body('productInterest').isString().bail().isLength({ max: 150 }).matches(slug).withMessage('Select a product interest.'),
  body('applicationDetails').isString().bail().trim().isLength({ min: 10, max: 2500 }).withMessage('Describe your application in 10 to 2,500 characters.'),
  body('expectedQuantity').optional().isString().bail().trim().isLength({ max: 100 }).withMessage('Expected quantity is too long.')
];

export const publicRoutes = Router();
publicRoutes.get('/products', requireDatabase, async (_req, res) => {
  const items = await Product.find({ status: 'active', inventoryOnly: { $ne: true } }).sort({ order: 1, _id: 1 }).select('name slug category description images applications specifications color order status').lean();
  sendResponse(res, responses.catalogue, { items });
});
publicRoutes.get('/content', requireDatabase, async (_req, res) => {
  const content = await Content.findOne({ key: 'site' }).select('intro contact -_id').lean();
  sendResponse(res, responses.content, { intro: content?.intro ?? defaultContent.intro, contact: content?.contact ?? defaultContent.contact });
});
publicRoutes.post('/enquiries',
  rateLimit({ windowMs: 15 * 60 * 1000, limit: 15, standardHeaders: 'draft-8', legacyHeaders: false, message: { message: 'Too many enquiries. Try again later.' } }),
  ...enquiryFields, valid, requireDatabase,
  async (req, res) => {
    const { 'idempotency-key': idempotencyKey, ...fields } = req.input;
    const values = { ...fields, phone: fields.phone ?? '', expectedQuantity: fields.expectedQuantity ?? '' };
    const fingerprint = createHash('sha256').update(JSON.stringify(values, Object.keys(values).sort())).digest('hex');
    const findExisting = () => Enquiry.findOne({ idempotencyKey }).select('+fingerprint').lean();
    const replyToReplay = existing => {
      if (existing?.fingerprint !== fingerprint) fail(409, 'This submission identifier was already used for different details.');
      return sendResponse(res, responses.enquiryId, { id: existing._id });
    };

    const existing = await findExisting();
    if (existing) return replyToReplay(existing);
    if (values.productInterest !== 'general' && !(await Product.exists({ slug: values.productInterest, status: 'active' }))) {
      fail(422, 'That product is unavailable. Choose another product or General enquiry.');
    }
    try {
      const enquiry = await Enquiry.create({ ...values, idempotencyKey, fingerprint });
      return sendResponse(res, responses.enquiryId, { id: enquiry.id }, 201);
    } catch (error) {
      if (error.code !== 11000) throw error;
      return replyToReplay(await findExisting());
    }
  }
);

export const employeeRoutes = Router();
employeeRoutes.use(requireDatabase, authenticate, authorise('employee'));
employeeRoutes.get('/dashboard', async (req, res) => {
  const content = await Content.findOne({ key: 'site' }).select('announcement -_id').lean();
  res.json({ profile: req.user, announcement: content?.announcement ?? '' });
});

const admin = Router();
admin.use(requireDatabase, authenticate, authorise('admin'));
admin.get('/dashboard', async (_req, res) => {
  const [activeProducts, enquiries, newEnquiries] = await Promise.all([
    Product.countDocuments({ status: 'active' }), Enquiry.countDocuments(), Enquiry.countDocuments({ status: 'New' })
  ]);
  res.json({ activeProducts, enquiries, newEnquiries });
});
admin.get('/products', async (_req, res) => {
  const items = await Product.find().sort({ order: 1, _id: 1 }).lean();
  res.json({ items });
});
admin.post('/products', ...productFields(), valid, async (req, res) => {
  res.status(201).json({ product: await Product.create(req.input) });
});
admin.patch('/products/:id', param('id').isMongoId(), ...productFields().map(field=>field.optional()), valid, async (req, res) => {
  const { id, ...fields } = req.input;
  if (!Object.keys(fields).length) fail(422,'Supply fields to update.');
  const product = await Product.findByIdAndUpdate(id, { $set: fields }, { returnDocument: 'after', runValidators: true });
  if (!product) fail(404, 'Product not found.');
  res.json({ product });
});
admin.get('/enquiries',
  query('page').optional().isInt({ min: 1, max: 10000 }).toInt(),
  query('status').optional().isIn(enquiryStatuses), valid, async (req, res) => {
    const { page = 1, status } = req.input;
    const filter = status ? { status } : {};
    const [items, count] = await Promise.all([
      Enquiry.find(filter).sort({ createdAt: -1, _id: -1 }).skip((page - 1) * 20).limit(20).lean(),
      Enquiry.countDocuments(filter)
    ]);
    res.json({ items, page, pages: Math.max(1, Math.ceil(count / 20)) });
  });
admin.patch('/enquiries/:id', param('id').isMongoId(), body('status').isIn(enquiryStatuses), valid, async (req, res) => {
  const { id, status } = req.input;
  const updated = await Enquiry.findByIdAndUpdate(id, { $set: { status } }, { returnDocument: 'after', runValidators: true });
  if (!updated) fail(404, 'Enquiry not found.');
  res.json({ enquiry: updated });
});
admin.get('/content', async (_req, res) => {
  const data = await Content.findOne({ key: 'site' }).select('intro contact announcement -_id').lean();
  res.json(data ?? defaultContent);
});
admin.put('/content',
  body('intro').isString().bail().trim().isLength({ min: 10, max: 700 }).withMessage('Enter an introduction of 10 to 700 characters.'),
  body('contact').isString().bail().trim().isLength({ min: 10, max: 350 }).withMessage('Enter a contact description of 10 to 350 characters.'),
  body('announcement').isString().bail().trim().isLength({ max: 2500 }).withMessage('The announcement is too long.'),
  valid, async (req, res) => {
    await Content.updateOne({ key: 'site' }, { $set: req.input }, { upsert: true, runValidators: true });
    res.json(req.input);
  });

export const adminRoutes = admin;
