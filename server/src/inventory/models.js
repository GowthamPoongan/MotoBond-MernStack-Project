import mongoose from 'mongoose';
const { Schema, model } = mongoose;
const options = { timestamps: true, versionKey: false, strict: 'throw' };
const identifier = { type: String, required: true, unique: true };
const ref = name => ({ type: Schema.Types.ObjectId, ref: name, required: true, index: true });
const amount = { type: Number, min: 0, required: true };

export const Vendor = model('Vendor', new Schema({
  vendorCode: identifier, vendorName: { type: String, required: true }, contactPerson: String,
  email: String, phone: String, address: String, city: String, country: String, notes: String,
  isActive: { type: Boolean, default: true }
}, options));
const item = new Schema({ productId: ref('Product'), rollCount: amount, rollLength: amount, purchasePrice: amount }, { _id: false });
export const Purchase = model('Purchase', new Schema({
  purchaseNumber: identifier, vendorId: ref('Vendor'), purchaseDate: Date, invoiceNumber: String,
  items: [item], totalRolls: amount, totalLength: amount, totalAmount: amount, notes: String
}, options));
export const Roll = model('Roll', new Schema({
  rollId: identifier, productId: ref('Product'), purchaseId: ref('Purchase'), receivedAt: Date,
  originalLength: amount, remainingLength: amount, damagedLength: amount, purchaseCostPerMetre: Number,
  status: { type: String, enum: ['AVAILABLE','PARTIALLY_USED','DEPLETED','DAMAGED'], required: true }
}, options));
export const Movement = model('StockMovement', new Schema({
  movementNumber: identifier, movementType: { type: String, enum: ['STOCK_RECEIVED','STOCK_CUT','STOCK_DAMAGED','STOCK_ADJUSTED'], index: true },
  productId: ref('Product'), purchaseId: ref('Purchase'), rollId: { type: String, index: true },
  previousLength: amount, newLength: amount, quantity: Number, reason: String, remarks: String, reference: String
}, options));
export const Operation = model('StockOperation', new Schema({ key: identifier, fingerprint: String, result: Schema.Types.Mixed }, options));
