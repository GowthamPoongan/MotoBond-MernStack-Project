import mongoose from 'mongoose';
import { catalogSeed, defaultContent } from '../../shared/content.js';
import { story } from '../../shared/story.js';
import { Content, Enquiry, Product, Session, User } from './models.js';

export async function connectDatabase(uri) {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
  await Promise.all([Content, Enquiry, Product, Session, User].map(model => model.createIndexes()));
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
