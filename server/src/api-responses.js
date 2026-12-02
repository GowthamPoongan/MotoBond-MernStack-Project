import { z } from 'zod';
import { enquiryStatuses } from '../../shared/content.js';

export const id = z.string().regex(/^[a-f0-9]{24}$/i);
const text = z.string().min(1);
const amount = z.number().nonnegative();
const count = z.number().int().nonnegative();
const timestamp = z.iso.datetime();
const optionalText = z.string().optional();
const strings = z.array(z.string()).optional();

export const catalogueProduct = z.object({
  _id: id, name: text, slug: text, category: text, description: text,
  applications: strings, specifications: strings, images: strings
});
export const productResponse = catalogueProduct.extend({
  sku: text.optional(), status: z.enum(['active', 'inactive']),
  minimumStock: amount.optional(), inventoryOnly: z.boolean().optional(), order: count.optional(),
  purchasePrice: amount.nullish(), sellingPrice: amount.nullish(),
  width: amount.nullish(), thickness: amount.nullish(), standardRollLength: amount.nullish()
});
export const enquiryResponse = z.object({
  _id: id, name: text, email: z.email(), company: text, productInterest: text,
  applicationDetails: text, status: z.enum(enquiryStatuses), phone: optionalText, expectedQuantity: optionalText
});

const vendor = z.object({ _id: id, vendorCode: text, vendorName: text, isActive: z.boolean() });
const purchaseItem = z.object({ productId: id, rollCount: count.positive(), rollLength: amount.positive(), purchasePrice: amount.positive() });
const purchase = z.object({
  _id: id, purchaseNumber: text, vendorId: id, purchaseDate: timestamp, items: z.array(purchaseItem).min(1),
  totalRolls: count.positive(), totalLength: amount.positive(), totalAmount: amount.positive()
});
const roll = z.object({
  _id: id, rollId: text, productId: id, purchaseId: id, receivedAt: timestamp,
  originalLength: amount.positive(), remainingLength: amount, damagedLength: amount,
  purchaseCostPerMetre: amount.nullish(), status: z.enum(['AVAILABLE', 'PARTIALLY_USED', 'DEPLETED', 'DAMAGED'])
});
const movement = z.object({
  _id: id, movementNumber: text, movementType: z.enum(['STOCK_RECEIVED', 'STOCK_CUT', 'STOCK_DAMAGED', 'STOCK_ADJUSTED']),
  productId: id, purchaseId: id, rollId: text, previousLength: amount, newLength: amount, quantity: z.number(),
  createdAt: timestamp, reason: optionalText, reference: optionalText, remarks: optionalText
});
const totals = {
  availableRolls: count, availableMetres: amount, damagedMetres: amount,
  knownValue: amount, uncostedRolls: count
};
const stockChange = z.object({
  movement, rollId: text, previousLength: amount, remainingLength: amount,
  transactionDate: timestamp, transactionReference: text
});

export const pageOf = item => z.object({ items: z.array(item), total: count, page: count.positive(), pages: count });

export const responses = {
  vendor, purchase, roll, movement, stockChange,
  inventory: pageOf(productResponse.extend({ ...totals, minimumStock: amount, lowStock: z.boolean() })),
  rolls: pageOf(roll).extend({ product: productResponse }),
  summary: z.object({ ...totals, products: count, lowStock: count, valueComplete: z.boolean() }),
  categories: z.object({ items: z.array(text) }),
  receipt: z.object({ purchase, rollIds: z.array(text).min(1) }),
  cut: stockChange.extend({ cutLength: amount.positive() }),
  catalogue: z.object({ items: z.array(catalogueProduct) }),
  content: z.object({ intro: text, contact: text }),
  enquiryId: z.object({ id })
};

export function validateResponse(schema, payload) {
  // Check the JSON clients receive, after Mongoose converts dates and ObjectIds.
  const data = JSON.parse(JSON.stringify(payload));
  const result = schema.safeParse(data);
  if (!result.success) {
    const fields = result.error.issues.map(issue => issue.path.join('.') || 'response');
    const error = new Error('Invalid API response fields: ' + fields.join(', '));
    error.code = 'INVALID_API_RESPONSE';
    throw error;
  }
  return data;
}

export function sendResponse(res, schema, payload, status = 200) {
  return res.status(status).json(validateResponse(schema, payload));
}
