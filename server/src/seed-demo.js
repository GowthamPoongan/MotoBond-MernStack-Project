import mongoose from 'mongoose';
import { config } from './config.js';
import { connectDatabase, initializeContent } from './db.js';
import { Product } from './models.js';
import { Vendor } from './inventory/models.js';
import { receive, changeStock, transact } from './inventory/service.js';
import { story } from '../../shared/story.js';

export async function seedDemo(count = 200) {
  if (!Number.isInteger(count) || count < 1 || count > 2000) throw Error('DEMO_PRODUCT_COUNT must be 1–2000.');
  await initializeContent();
  const vendors = [];
  for (const code of ['NORTH','WEST','EAST','SOUTH']) {
    const vendorCode = 'DEMO-' + code;
    vendors.push(await Vendor.findOneAndUpdate({vendorCode},{ $setOnInsert:{ vendorCode,vendorName:'Demo '+code+' Materials', notes:'Fictional demonstration vendor.' } },{upsert:true,returnDocument:'after'}));
  }
  for (let index=0; index<count; index++) {
    const family = story.products[index % story.products.length];
    const sku = 'DEMO-' + String(index+1).padStart(4,'0');
    const width = [12,19,25,38,50][Math.floor(index/5)%5];
    const length = [25,50,100,150][Math.floor(index/25)%4];
    const product = await Product.findOneAndUpdate({sku},{ $setOnInsert:{ sku,slug:sku.toLowerCase(),name:family.title+' · '+width+' mm · '+sku,
      category:family.code,description:family.use,width,standardRollLength:length,minimumStock:index%9===0 ? length*4 : length,
      purchasePrice:50+index,inventoryOnly:true,status:'active' } },{upsert:true,returnDocument:'after'});
    const input = {vendorId:String(vendors[index%vendors.length]._id),invoiceNumber:sku,notes:'Fictional demo receipt',
      items:[{productId:String(product._id),rollCount:3,rollLength:length,purchasePrice:50+index}]};
    const receipt = await transact('receipt-'+sku,'STOCK_RECEIVED',input,s=>receive(input,s));
    if (index%3===0) {
      const type = index%2 ? 'STOCK_DAMAGED' : 'STOCK_CUT';
      const cut = {productId:String(product._id),rollId:receipt.rollIds[0],length:index%4===0 ? length/2 : length,reason:'Demo operating history'};
      await transact('usage-'+sku,type,cut,s=>changeStock(cut,s,type));
    }
  }
}
try {
  if (!config.database) throw Error('Configure MONGODB_URI for the demonstration database.');
  await connectDatabase(config.database);
  await seedDemo(Number(process.env.DEMO_PRODUCT_COUNT || 200));
  console.log('Demo seed complete.');
} finally { await mongoose.disconnect(); }
