import mongoose from 'mongoose';
import { randomUUID, createHash } from 'node:crypto';
import { Product } from '../models.js';
import { Vendor, Purchase, Roll, Movement, Operation } from './models.js';
import { fail } from '../validation.js';

const number = prefix => prefix + '-' + randomUUID();
export const metres = n => Math.round(n * 1000) / 1000;
export function positive(value, label, scale = 1000) {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0 || value > 1000000 ||
      Math.round(value * scale) / scale !== value) fail(422, 'Invalid ' + label + '.');
  return value;
}
export function objectId(value) {
  if (typeof value !== 'string' || !/^[a-f\d]{24}$/i.test(value)) fail(422, 'Invalid record identifier.');
  return value;
}
export function note(value, max = 500) {
  if (value == null) return '';
  if (typeof value !== 'string' || value.length > max) fail(422, 'Invalid text field.');
  return value.trim();
}
async function active(model, id, session) {
  const filter = model === Product ? { status: 'active' } : { isActive: true };
  const found = await model.findOneAndUpdate({ _id: objectId(id), ...filter }, { $currentDate: { updatedAt: true } }, { session });
  if (!found) fail(422, 'Choose an active ' + model.modelName.toLowerCase() + '.');
}
export async function receive(input, session) {
  const { vendorId, items } = input;
  await active(Vendor, vendorId, session);
  if (!Array.isArray(items) || !items.length || items.length > 50) fail(422, 'Supply 1 to 50 purchase lines.');
  const suppliedDate = input.purchaseDate;
  if (suppliedDate !== undefined && (typeof suppliedDate !== 'string' || !/^\d{4}-\d{2}-\d{2}(?:T.*)?$/.test(suppliedDate))) fail(422,'Invalid purchase date.');
  const purchaseDate = suppliedDate === undefined ? new Date() : new Date(suppliedDate);
  if (!Number.isFinite(purchaseDate.getTime()) || (suppliedDate?.length===10 && purchaseDate.toISOString().slice(0,10)!==suppliedDate)) fail(422, 'Invalid purchase date.');
  const purchase = new Purchase({ purchaseNumber: number('MT-PO'), vendorId, purchaseDate,
    invoiceNumber: note(input.invoiceNumber, 120), notes: note(input.notes), items: [], totalLength: 0, totalAmount: 0, totalRolls: 0 });
  const rolls = [];
  const movements = [];
  for (const item of items) {
    if (!item || typeof item !== 'object') fail(422, 'Invalid purchase item.');
    const { productId, rollCount, rollLength, purchasePrice } = item;
    await active(Product, productId, session);
    positive(rollCount, 'roll count', 1);
    positive(rollLength, 'roll length');
    positive(purchasePrice, 'price per roll', 100);
    purchase.totalRolls += rollCount;
    if (purchase.totalRolls > 500) fail(422, 'Maximum 500 rolls per receipt.');
    purchase.items.push({ productId, rollCount, rollLength, purchasePrice });
    purchase.totalLength = metres(purchase.totalLength + rollLength * rollCount);
    purchase.totalAmount = Math.round((purchase.totalAmount + purchasePrice * rollCount) * 100) / 100;
    for (let i = 0; i < rollCount; i++) {
      const rollId = number('MT-ROLL');
      rolls.push({ rollId, productId, purchaseId: purchase._id, originalLength: rollLength, remainingLength: rollLength,
        damagedLength: 0, purchaseCostPerMetre: purchasePrice / rollLength, status: 'AVAILABLE', receivedAt: purchaseDate });
      movements.push({ movementNumber: number('MT-MV'), movementType: 'STOCK_RECEIVED', rollId, productId, purchaseId: purchase._id,
        previousLength: 0, newLength: rollLength, quantity: rollLength, reference: purchase.purchaseNumber });
    }
  }
  await purchase.save({ session });
  await Roll.insertMany(rolls, { session });
  await Movement.insertMany(movements, { session });
  return { purchase: purchase.toObject(), rollIds: rolls.map(roll => roll.rollId) };
}
export async function changeStock(input, session, type) {
  await active(Product, input.productId, session);
  const rollId = note(input.rollId, 100);
  const roll = await Roll.findOne({ rollId, productId: input.productId }).session(session);
  if (!roll) fail(404, 'Roll not found for the selected product.');
  const previousLength = roll.remainingLength;
  if (type === 'STOCK_CUT' && input.expectedRemainingLength !== undefined &&
      positive(input.expectedRemainingLength, 'preview balance') !== previousLength) {
    fail(409, 'This roll changed. Review its refreshed balance before retrying.');
  }
  const reason = note(input.reason);
  let newLength;
  if (type === 'STOCK_ADJUSTED') {
    newLength = input.newLength;
    if (newLength !== 0) positive(newLength, 'adjusted length');
    if (newLength === previousLength || newLength > metres(roll.originalLength - roll.damagedLength)) fail(422, 'Adjustment exceeds usable capacity or makes no change.');
  } else {
    const length = positive(input.length, 'length');
    if (!['AVAILABLE','PARTIALLY_USED'].includes(roll.status) || length > previousLength) fail(409, 'Insufficient usable tape.');
    newLength = metres(previousLength - length);
    if (type === 'STOCK_DAMAGED') roll.damagedLength = metres(roll.damagedLength + length);
  }
  if (type !== 'STOCK_CUT' && !reason) fail(422, 'A reason is required.');
  roll.remainingLength = newLength;
  roll.status = newLength === 0 ? (type === 'STOCK_DAMAGED' ? 'DAMAGED' : 'DEPLETED') :
    newLength === roll.originalLength ? 'AVAILABLE' : 'PARTIALLY_USED';
  await roll.save({ session });
  const movement = new Movement({ movementNumber: number('MT-MV'), movementType: type, productId: roll.productId,
    purchaseId: roll.purchaseId, rollId, previousLength, newLength, quantity: metres(newLength - previousLength),
    reason, remarks: note(input.remarks), reference: note(input.reference, 120) });
  await movement.save({ session });
  return { movement: movement.toObject(), rollId, previousLength, remainingLength: newLength,
    ...(type === 'STOCK_CUT' ? { cutLength: input.length } : {}), transactionDate: movement.createdAt, transactionReference: movement.movementNumber };
}
export async function transact(key, type, input, work) {
  if (!/^[\w-]{8,128}$/.test(key || '')) fail(422, 'Supply an Idempotency-Key of 8 to 128 characters.');
  const fingerprint = createHash('sha256').update(JSON.stringify([type, input])).digest('hex');
  const replay = record => {
    if (record.fingerprint !== fingerprint) fail(409, 'Submission key already used with other details.');
    return record.result;
  };
  try {
    return await mongoose.connection.transaction(async session => {
      const prior = await Operation.findOne({ key }).session(session);
      if (prior) return replay(prior);
      const result = await work(session);
      await new Operation({ key, fingerprint, result }).save({ session });
      return result;
    });
  } catch (error) {
    if (error.code === 20) fail(503, 'Stock changes require a MongoDB replica set.');
    if (error.code === 11000) {
      const prior = await Operation.findOne({ key });
      if (prior) return replay(prior);
    }
    throw error;
  }
}
