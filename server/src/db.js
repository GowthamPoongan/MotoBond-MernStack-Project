import mongoose from 'mongoose';
import { Vendor, Purchase, Roll, Movement, Operation } from './inventory/models.js';
import { catalogSeed, defaultContent } from '../../shared/content.js';
import { story } from '../../shared/story.js';
import { Content, Enquiry, Product, Session, User } from './models.js';

export async function connectDatabase(uri, databaseName) {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000, ...(databaseName ? { dbName: databaseName } : {}) });
  await Promise.all([Content, Enquiry, Product, Session, User, Vendor, Purchase, Roll, Movement, Operation].map(model => model.createIndexes()));
}

export async function initializeContent() {
  const products = catalogSeed(story);
  const insertedAt = new Date();
  const operations = products.map(product => ({
    updateOne: {
      filter: { slug: product.slug },
      update: { $setOnInsert: { ...product, createdAt: insertedAt, updatedAt: insertedAt } },
      upsert: true, timestamps: false
    }
  }));
  await Product.bulkWrite(operations);
  const legacy = Product.find({sku:{$exists:false}}).select('_id').lean().cursor();
  for await (const product of legacy) {
    await Product.updateOne({_id:product._id,sku:{$exists:false}},{$set:{sku:'MT-'+String(product._id).toUpperCase()}});
  }
  await Content.updateOne({ key: 'site' }, {
    $setOnInsert: { ...defaultContent, createdAt: insertedAt, updatedAt: insertedAt }
  }, { upsert: true, setDefaultsOnInsert: true, timestamps: false });
}

export function requireDatabase(_req, res, next) {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ message: 'This service is temporarily unavailable. Please try again later.' });
  }
  next();
}
