import mongoose from 'mongoose';
import { randomUUID } from 'node:crypto';
import { enquiryStatuses } from '../../shared/content.js';

mongoose.set('bufferCommands', false);
mongoose.set('autoCreate', false);
mongoose.set('autoIndex', false);
const schemaOptions = { timestamps: true, versionKey: false };

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, unique: true, trim: true, lowercase: true, maxlength: 254 },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ['employee', 'admin'], required: true },
  employeeId: { type: String, trim: true, maxlength: 80 },
  status: { type: String, enum: ['active', 'inactive'], default: 'active' }
}, schemaOptions);

const sessionSchema = new mongoose.Schema({
  tokenId: { type: String, required: true, unique: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  expiresAt: { type: Date, required: true, expires: 0 }
}, { versionKey: false });

const productSchema = new mongoose.Schema({
  sku: { type: String, unique: true, sparse: true, uppercase: true, trim: true, default: () => 'MT-'+randomUUID().toUpperCase() },
  tapeType: String, width: Number, thickness: Number, brand: String, manufacturer: String,
  standardRollLength: Number, purchasePrice: Number, sellingPrice: Number,
  minimumStock: { type: Number, min: 0, default: 0 },
  inventoryOnly: { type: Boolean, default: false },
  name: { type: String, required: true, trim: true, maxlength: 140 },
  slug: { type: String, required: true, unique: true, maxlength: 150 },
  category: { type: String, required: true, trim: true, maxlength: 60 },
  description: { type: String, required: true, trim: true, maxlength: 2500 },
  applications: { type: [String], default: [] },
  specifications: { type: [String], default: [] },
  images: { type: [String], default: [] },
  status: { type: String, enum: ['active', 'inactive'], default: 'active' },
  color: { type: String, default: '#edf7f0' },
  order: { type: Number, default: 100, min: 0, max: 9999 }
}, schemaOptions);
productSchema.index({ status: 1, order: 1, _id: 1 });

const enquirySchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, lowercase: true, maxlength: 254 },
  company: { type: String, required: true, trim: true, maxlength: 120 },
  phone: { type: String, trim: true, maxlength: 30, default: '' },
  productInterest: { type: String, required: true, maxlength: 150 },
  applicationDetails: { type: String, required: true, maxlength: 2500 },
  expectedQuantity: { type: String, maxlength: 100, default: '' },
  status: { type: String, enum: enquiryStatuses, default: 'New' },
  idempotencyKey: { type: String, required: true, unique: true, select: false },
  fingerprint: { type: String, required: true, select: false }
}, schemaOptions);
enquirySchema.index({ createdAt: -1, _id: -1 });
enquirySchema.index({ status: 1, createdAt: -1 });

const contentSchema = new mongoose.Schema({
  key: { type: String, required: true, unique: true },
  intro: { type: String, required: true, maxlength: 700 },
  contact: { type: String, required: true, maxlength: 350 },
  announcement: { type: String, maxlength: 2500, default: '' }
}, schemaOptions);

export const User = mongoose.model('User', userSchema);
export const Session = mongoose.model('Session', sessionSchema);
export const Product = mongoose.model('Product', productSchema);
export const Enquiry = mongoose.model('Enquiry', enquirySchema);
export const Content = mongoose.model('Content', contentSchema);
