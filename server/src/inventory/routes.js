import { Router } from 'express';
import { requireDatabase } from '../db.js';
import { requireDemoAccess } from '../demo-access.js';
import { enquiryStatuses } from '../../../shared/content.js';
import { Product, Enquiry } from '../models.js';
import { Vendor, Purchase, Roll, Movement } from './models.js';
import { objectId, positive, note, receive, changeStock, transact } from './service.js';
import { fail } from '../validation.js';
import { catalogueProduct, enquiryResponse, pageOf, productResponse, responses, sendResponse, validateResponse } from '../api-responses.js';

export const inventory = Router();
const pageNumber = (raw, fallback, max) => {
  const n = Number(raw ?? fallback);
  if (!Number.isInteger(n) || n < 1 || n > max) fail(422, 'Invalid pagination.');
  return n;
};
function paging(query) {
  const page = pageNumber(query.page, 1, 100000);
  const limit = pageNumber(query.limit, 25, 250);
  return { page, limit, skip: (page - 1) * limit };
}
function search(query, fields) {
  const term = note(query.q, 100);
  if (!term) return {};
  const escaped = Array.from(term, ch => '.*+?^${}()|[]\\'.includes(ch) ? '\\' + ch : ch).join('');
  return { $or: fields.map(field => ({ [field]: new RegExp(escaped, 'i') })) };
}
async function list(model, filter, query) {
  const { page, limit, skip } = paging(query);
  const [items, total] = await Promise.all([model.find(filter).sort({ createdAt: -1, _id: -1 }).skip(skip).limit(limit).lean(), model.countDocuments(filter)]);
  return { items, total, page, pages: Math.ceil(total / limit) };
}
async function found(promise) {
  const result = await promise;
  if (!result) fail(404, 'Record not found.');
  return result;
}
function records(model, body, creating) {
  if (!body || Array.isArray(body) || typeof body !== 'object') fail(422, 'Supply record fields.');
  const product = model === Product;
  const strings = product ? ['sku','name','slug','category','description','brand','manufacturer','tapeType'] :
    ['vendorCode','vendorName','contactPerson','email','phone','address','city','country','notes'];
  const numbers = product ? ['width','thickness','standardRollLength','minimumStock','purchasePrice','sellingPrice'] : [];
  const fields = {};
  for (const [key, value] of Object.entries(body)) {
    if (strings.includes(key)) fields[key] = note(value, key === 'description' ? 2500 : 250);
    else if (numbers.includes(key)) fields[key] = key === 'minimumStock' && value === 0 ? 0 : positive(value, key);
    else if (key === 'isActive' && typeof value === 'boolean') {
      if (product) fields.status = value ? 'active' : 'inactive';
      else fields.isActive = value;
    } else fail(422, 'Unsupported field: ' + key);
  }
  if (!Object.keys(fields).length) fail(422, 'Supply at least one field.');
  for (const key of product ? ['sku','name','category','description','slug'] : ['vendorCode','vendorName']) {
    if ((creating || key in fields) && !fields[key]) fail(422, key + ' is required.');
  }
  const code = product ? 'sku' : 'vendorCode';
  if (fields[code]) {
    fields[code] = fields[code].toUpperCase();
    if (!/^[A-Z0-9][A-Z0-9_-]{0,59}$/.test(fields[code])) fail(422, 'Invalid code.');
  }
  if (fields.slug && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(fields.slug)) fail(422, 'Invalid slug.');
  if (fields.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email)) fail(422, 'Invalid email.');
  if (creating && product) fields.inventoryOnly = true;
  return fields;
}

function inventoryPipeline(query, alerts) {
  const match = search(query, ['name','sku']);
  if (query.category) match.category = note(query.category, 60);
  if (alerts) match.status = 'active';
  const usable = { $and: [{ $in: ['$status',['AVAILABLE','PARTIALLY_USED']] }, { $gt: ['$remainingLength',0] }] };
  return [
    { $match: match },
    { $lookup: { from: Roll.collection.name, localField: '_id', foreignField: 'productId', as: 'stock',
      pipeline: [{ $group: { _id: null, availableRolls: { $sum: { $cond: [usable,1,0] } },
        availableMetres: { $sum: { $cond: [usable,'$remainingLength',0] } }, damagedMetres: { $sum: '$damagedLength' },
        knownValue: { $sum: { $cond: [usable,{ $multiply: ['$remainingLength','$purchaseCostPerMetre'] },0] } },
        uncostedRolls: { $sum: { $cond: [{ $and: [usable,{ $eq: [{ $ifNull: ['$purchaseCostPerMetre',null] },null] }] },1,0] } }
      } }] } },
    { $set: Object.fromEntries(['availableRolls','availableMetres','damagedMetres','knownValue','uncostedRolls'].map(field =>
      [field,{ $ifNull: [{ $first: '$stock.' + field },0] }])) },
    { $unset: 'stock' }, { $set: { availableMetres: { $round: ['$availableMetres',3] }, damagedMetres: { $round: ['$damagedMetres',3] }, minimumStock: { $ifNull: ['$minimumStock',0] } } },
    { $set: { lowStock: { $and: [{ $eq: ['$status','active'] },{ $lt: ['$availableMetres','$minimumStock'] }] } } },
    ...(alerts ? [{ $match: { lowStock: true } }] : [])
  ];
}
async function inventoryPage(req,res) {
  const { page, limit, skip } = paging(req.query);
  const [result] = await Product.aggregate([...inventoryPipeline(req.query, req.path.startsWith('/alerts')),
    { $sort: { name: 1, _id: 1 } }, { $facet: { items: [{ $skip: skip },{ $limit: limit }], count: [{ $count: 'total' }] } }]);
  const total = result.count[0]?.total || 0;
  sendResponse(res, responses.inventory, { items: result.items, total, page, pages: Math.ceil(total / limit) });
}
const guarded = [requireDemoAccess];
for (const [path, model] of [['products',Product],['vendors',Vendor]]) {
  const schema = model === Product ? productResponse : responses.vendor;
  const listSchema = pageOf(schema);
  inventory.get('/' + path, (req,res,next) => {
    if (model === Product && !Object.keys(req.query).length) return next('route');
    next();
  }, ...guarded, async (req,res) => {
    const filter = search(req.query, model === Product ? ['sku','name'] : ['vendorCode','vendorName']);
    if (req.query.category && model === Product) filter.category = note(req.query.category);
    if (req.query.active !== undefined) {
      if (!['true','false'].includes(req.query.active)) fail(422,'Invalid active filter.');
      if (model === Product) filter.status = req.query.active === 'true' ? 'active' : 'inactive';
      else filter.isActive = req.query.active === 'true';
    }
    sendResponse(res, listSchema, await list(model,filter,req.query));
  });
  inventory.get('/' + path + '/:id', ...guarded, async (req,res) => sendResponse(res, schema, await found(model.findById(objectId(req.params.id)).lean())));
  inventory.post('/' + path, ...guarded, async (req,res) => sendResponse(res, schema, await model.create(records(model,req.body,true)), 201));
  inventory.patch('/' + path + '/:id', ...guarded, async (req,res) => sendResponse(res, schema, await found(model.findByIdAndUpdate(objectId(req.params.id),
    { $set: records(model,req.body,false) }, { returnDocument: 'after', runValidators: true }))));
}
inventory.patch('/products/:id/deactivate', ...guarded, async (req,res) => sendResponse(res, productResponse, await found(Product.findByIdAndUpdate(objectId(req.params.id),{ status: 'inactive' },{ returnDocument: 'after' }))));
inventory.get(['/inventory','/alerts/low-stock'], ...guarded, inventoryPage);
inventory.get('/inventory-categories', ...guarded, async (_req,res)=>sendResponse(res, responses.categories, {items:(await Product.distinct('category')).sort()}));
inventory.get('/catalog/:slug', requireDatabase, async (req,res)=>sendResponse(res, catalogueProduct, await found(Product.findOne({slug:note(req.params.slug,150),status:'active',inventoryOnly:{$ne:true}}).select('name slug category description applications specifications images').lean())));
inventory.get('/inventory/:id/rolls', ...guarded, async (req,res) => {
  const product = await found(Product.findById(objectId(req.params.id)).lean());
  const filter = { productId: product._id, ...search(req.query,['rollId']) };
  if (req.query.usable === 'true') { filter.status = {$in:['AVAILABLE','PARTIALLY_USED']}; filter.remainingLength = {$gt:0}; }
  if (req.query.status==='WITH_DAMAGE') filter.damagedLength = {$gt:0};
  else if (req.query.status) {
    if (!['AVAILABLE','PARTIALLY_USED','DEPLETED','DAMAGED'].includes(req.query.status)) fail(422,'Invalid roll status.');
    filter.status = req.query.status;
  }
  sendResponse(res, responses.rolls, { product, ...await list(Roll,filter,req.query) });
});
inventory.get('/rolls/:rollId', ...guarded, async (req,res) => sendResponse(res, responses.roll, await found(Roll.findOne({ rollId: req.params.rollId }).lean())));
const purchasePage = pageOf(responses.purchase);
inventory.get(['/purchases','/vendors/:id/purchases'], ...guarded, async (req,res) => {
  const filter = search(req.query,['purchaseNumber','invoiceNumber']);
  if (req.params.id) { filter.vendorId = objectId(req.params.id); await found(Vendor.findById(filter.vendorId)); }
  sendResponse(res, purchasePage, await list(Purchase,filter,req.query));
});
inventory.get('/purchases/:id', ...guarded, async (req,res) => sendResponse(res, responses.purchase, await found(Purchase.findById(objectId(req.params.id)).lean())));
const movementPage = pageOf(responses.movement);
inventory.get(['/movements','/cuts','/dashboard/recent-movements'], ...guarded, async (req,res) => {
  const filter = search(req.query,['rollId','movementNumber','reference']);
  if (req.query.productId) filter.productId = objectId(req.query.productId);
  if (req.query.rollId) filter.rollId = note(req.query.rollId);
  if (req.query.type) {
    if (!['STOCK_CUT','STOCK_RECEIVED','STOCK_DAMAGED','STOCK_ADJUSTED'].includes(req.query.type)) fail(422,'Invalid movement type.');
    filter.movementType = req.query.type;
  }
  if (req.path === '/cuts') filter.movementType = 'STOCK_CUT';
  sendResponse(res, movementPage, await list(Movement,filter,req.query));
});
inventory.get('/movements/:id', ...guarded, async (req,res) => sendResponse(res, responses.movement, await found(Movement.findById(objectId(req.params.id)).lean())));
const enquiryPage = pageOf(enquiryResponse);
inventory.get('/enquiries', ...guarded, async (req,res) => {
  const filter = {};
  if (req.query.status === 'pending') filter.status = { $in: ['New', 'In Progress'] };
  else if (req.query.status && enquiryStatuses.includes(req.query.status)) filter.status = req.query.status;
  else if (req.query.status) fail(422, 'Invalid enquiry status.');
  sendResponse(res, enquiryPage, await list(Enquiry,filter,req.query));
});
inventory.get(['/dashboard/summary','/dashboard/inventory-valuation'], ...guarded, async (_req,res) => {
  const [totals] = await Product.aggregate([...inventoryPipeline({},false),{ $group: { _id: null, products: { $sum: 1 },
    availableRolls: { $sum: '$availableRolls' }, availableMetres: { $sum: '$availableMetres' }, damagedMetres: { $sum: '$damagedMetres' },
    knownValue: { $sum: '$knownValue' }, uncostedRolls: { $sum: '$uncostedRolls' }, lowStock: { $sum: { $cond: ['$lowStock',1,0] } } } }]);
  const data = totals || { products: 0, availableRolls: 0, availableMetres: 0, damagedMetres: 0, knownValue: 0, uncostedRolls: 0, lowStock: 0 };
  delete data._id;
  sendResponse(res, responses.summary, { ...data, valueComplete: data.uncostedRolls === 0 });
});
for (const [path, type, schema] of [
  ['purchases', 'STOCK_RECEIVED', responses.receipt],
  ['cuts', 'STOCK_CUT', responses.cut],
  ['damage', 'STOCK_DAMAGED', responses.stockChange],
  ['adjustments', 'STOCK_ADJUSTED', responses.stockChange]
]) {
  inventory.post('/' + path,...guarded, async (req,res) => {
    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) fail(422,'Supply transaction details.');
    const result = await transact(req.get('Idempotency-Key'), type, req.body, async session => {
      const payload = type === 'STOCK_RECEIVED' ? await receive(req.body, session) : await changeStock(req.body, session, type);
      validateResponse(schema, payload);
      return payload;
    });
    sendResponse(res, schema, result, 201);
  });
}
