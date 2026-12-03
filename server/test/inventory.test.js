import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { once } from 'node:events';
import mongoose from 'mongoose';
import { connectDatabase } from '../src/db.js';
import { createApp } from '../src/app.js';
import { receive, changeStock, transact } from '../src/inventory/service.js';
import { Roll, Purchase, Movement } from '../src/inventory/models.js';

test('roll ledger and REST operations on a real replica set', { skip: !process.env.TEST_MONGODB_URI }, async t => {
  process.env.NODE_ENV = 'test';
  process.env.ENABLE_DEMO_PORTALS = 'true';
  const uri = new URL(process.env.TEST_MONGODB_URI);
  uri.pathname = '/motobond_test_' + randomUUID().replaceAll('-','');
  await connectDatabase(uri.href);
  t.after(async () => { await mongoose.connection.dropDatabase(); await mongoose.disconnect(); });
  const server = createApp({serveClient:false,log:false}).listen(0,'127.0.0.1');
  await once(server,'listening');
  t.after(() => new Promise(resolve => server.close(resolve)));
  async function request(path, body, method = 'POST', key = randomUUID(), status = body ? 201 : 200) {
    const res = await fetch('http://127.0.0.1:' + server.address().port + '/api' + path, {
      method: body ? method : 'GET', headers:{'Content-Type':'application/json','Idempotency-Key':key}, body:JSON.stringify(body)
    });
    const data = await res.json();
    assert.equal(res.status,status,JSON.stringify(data));
    return data;
  }
  assert.equal((await request('/demo-access')).enabled, true);
  process.env.NODE_ENV = 'production';
  try {
    assert.equal((await request('/demo-access')).enabled, false);
    await request('/inventory', undefined, 'GET', randomUUID(), 403);
    await request('/cuts', {}, 'POST', randomUUID(), 403);
  } finally {
    process.env.NODE_ENV = 'test';
  }
  const product = {sku:'DEMO-TEST',name:'Test foam',slug:'test-foam',description:'Test adhesive',category:'BOND',minimumStock:470};
  const { _id: productId } = await request('/products',product);
  await request('/products',product,'POST',randomUUID(),409);
  const vendor = await request('/vendors',{vendorCode:'A',vendorName:'Demo A'});
  const receipt = {vendorId:vendor._id,items:[{productId,rollCount:5,rollLength:100,purchasePrice:200}]};
  const key = randomUUID();
  const received = await request('/purchases',receipt,'POST',key);
  assert.equal(new Set(received.rollIds).size,5);
  assert.deepEqual((await request('/purchases',receipt,'POST',key)).rollIds,received.rollIds);
  assert.equal((await request('/dashboard/summary')).availableMetres,500);
  const cut = { productId, rollId:received.rollIds[0], length:35 };
  assert.equal((await request('/cuts',cut)).remainingLength,65);
  assert.equal((await request('/cuts',{...cut,length:15})).remainingLength,50);
  for (const [length,status] of [[60,409],[0,422],[-1,422]]) await request('/cuts',{...cut,length},'POST',randomUUID(),status);
  assert.equal((await request('/alerts/low-stock')).items[0]._id,productId);
  await request('/damage',{...cut,length:50,reason:'Crushed edge'});
  const summary = await request('/dashboard/inventory-valuation');
  assert.equal(summary.availableRolls,4); assert.equal(summary.availableMetres,400);
  assert.equal(summary.damagedMetres,50); assert.equal(summary.knownValue,800);
  const second = await request('/vendors',{vendorCode:'B',vendorName:'Demo B'});
  await request('/purchases',{...receipt,vendorId:second._id});
  for (const id of [vendor._id,second._id]) assert.equal((await request('/vendors/'+id+'/purchases')).total,1);
  const replay = randomUUID();
  const concurrent = {...cut,rollId:received.rollIds[1],length:70};
  await Promise.all([request('/cuts',concurrent,'POST',replay),request('/cuts',concurrent,'POST',replay)]);
  assert.equal((await request('/rolls/'+concurrent.rollId)).remainingLength,30);
  const bodies = [0.00000001, 0.1234];
  for (const length of bodies) await request('/cuts',{...concurrent,length},'POST',randomUUID(),422);
  const competing = {...cut,rollId:received.rollIds[2],length:70};
  const responses=await Promise.all([1,2].map(()=>fetch('http://127.0.0.1:'+server.address().port+'/api/cuts',{
    method:'POST',headers:{'Content-Type':'application/json','Idempotency-Key':randomUUID()},body:JSON.stringify(competing)
  })));
  assert.deepEqual(responses.map(r=>r.status).sort(),[201,409]);
  assert.equal((await request('/rolls/'+competing.rollId)).remainingLength,30);
  await request('/adjustments',{...competing,newLength:31,reason:'Physical count'});
  assert.equal((await request('/rolls/'+competing.rollId)).remainingLength,31);
  await request('/adjustments',{...competing,newLength:101,reason:'Physical count'},'POST',randomUUID(),422);
  await Roll.updateOne({rollId:competing.rollId},{$unset:{purchaseCostPerMetre:1}});
  const unknown=await request('/dashboard/inventory-valuation');
  assert.equal(unknown.uncostedRolls,1); assert.equal(unknown.valueComplete,false);
  const before = await Promise.all([Roll.countDocuments(),Purchase.countDocuments(),Movement.countDocuments()]);
  for (const work of [s => receive(receipt,s),s => changeStock({...concurrent,length:5},s,'STOCK_CUT')]) {
    await assert.rejects(transact(randomUUID(),'test',{},async s => {await work(s); throw Error('Simulated failure before commit');}),/Simulated failure/);
  }
  assert.deepEqual(await Promise.all([Roll.countDocuments(),Purchase.countDocuments(),Movement.countDocuments()]),before);
  assert.equal((await request('/rolls/'+concurrent.rollId)).remainingLength,30);
  assert.equal((await request('/inventory?q=DEMO-TEST&category=BOND&limit=1')).items.length,1);
  assert.equal((await request('/inventory?page=2&limit=1')).items.length,0);
  await request('/cuts',{...cut,productId:'invalid'},'POST',randomUUID(),422);
  await request('/purchases',{...receipt,vendorId:'invalid'},'POST',randomUUID(),422);
  await request('/vendors/'+vendor._id,{isActive:false},'PATCH',randomUUID(),200);
  await request('/purchases',receipt,'POST',randomUUID(),422);
  await request('/products/'+productId+'/deactivate',{},'PATCH',randomUUID(),200);
  await request('/cuts',{...concurrent,length:1},'POST',randomUUID(),422);
  await mongoose.disconnect(); await connectDatabase(uri.href);
  assert.equal((await request('/rolls/'+concurrent.rollId)).remainingLength,30);
  await Roll.collection.updateOne({ rollId: concurrent.rollId }, { $set: { remainingLength: -5 } });
  const malformed = await request('/rolls/'+concurrent.rollId, undefined, 'GET', randomUUID(), 500);
  assert.deepEqual(malformed, { message: 'The request could not be completed. Please try again later.' });
});
