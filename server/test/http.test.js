import { randomBytes, randomUUID } from 'node:crypto';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import bcrypt from 'bcrypt';
import mongoose from 'mongoose';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = randomBytes(48).toString('hex');

const { createApp } = await import('../src/app.js');
const { config } = await import('../src/config.js');
const { connectDatabase, initializeContent } = await import('../src/db.js');
const { Enquiry, User } = await import('../src/models.js');

async function start(t) {
  const server = createApp({ serveClient: false, log: false }).listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise(resolve => server.close(resolve)));
  const base = 'http://127.0.0.1:' + server.address().port + '/api';
  return async (path, { method = 'GET', cookie, body, headers = {} } = {}) => {
    const response = await fetch(base + path, {
      method,
      headers: {
        ...(cookie ? { Cookie: cookie } : {}),
        ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
        ...headers
      },
      body: body === undefined ? undefined : JSON.stringify(body)
    });
    const payload = await response.json();
    return { status: response.status, cookie: response.headers.get('Set-Cookie'), data: payload };
  };
}

test('returns safe errors for unavailable services, invalid enquiries and disallowed origins', async t => {
  const request = await start(t);
  assert.equal((await request('/health')).status, 503);
  assert.equal((await request('/enquiries', { method: 'POST', body: {} })).status, 422);
  const enquiry = { name: 'Test Buyer', email: 'buyer@example.com', company: 'Testing Company', productInterest: 'general', applicationDetails: 'Tape for test vehicle trim.' };
  const sendEnquiry = body => request('/enquiries', { method: 'POST', headers: { 'Idempotency-Key': randomUUID() }, body });
  assert.equal((await sendEnquiry(enquiry)).status, 503);
  assert.equal((await sendEnquiry({ ...enquiry, phone: '   ' })).status, 503);
  assert.equal((await sendEnquiry({ ...enquiry, phone: 'wrong number' })).status, 422);
  assert.equal((await request('/auth/login', { method: 'POST', headers: { Origin: 'https://unrelated.example' }, body: {} })).status, 403);
  assert.equal((await request('/unknown')).status, 404);
});

test('persists enquiries, authorizes portals, and updates products and content', { skip: !process.env.TEST_MONGODB_URI }, async t => {
  const uri = new URL(process.env.TEST_MONGODB_URI);
  uri.pathname = '/motobond_test_' + randomBytes(10).toString('hex');
  t.after(async () => {
    try {
      if (mongoose.connection.readyState === 1) await mongoose.connection.dropDatabase();
    }
    finally { await mongoose.disconnect(); }
  });
  await connectDatabase(uri.href);
  await initializeContent();
  const password = randomBytes(24).toString('hex');
  const passwordHash = await bcrypt.hash(password, 12);
  await User.insertMany([
    { name: 'Test Administrator', email: 'admin@example.com', passwordHash, role: 'admin' },
    { name: 'Test Employee', email: 'employee@example.com', passwordHash, role: 'employee', employeeId: 'TEST-01' }
  ]);

  const request = await start(t);
  assert.equal((await request('/health')).status, 200);
  const initial = await request('/products');
  assert.equal(initial.data.items.length, 5);
  assert.equal((await request('/admin/dashboard')).status, 401);

  const login = (email, role) => request('/auth/login', { method: 'POST', body: { email, password, role } });
  assert.equal((await login('employee@example.com', 'admin')).status, 401);
  const employee = await login('employee@example.com', 'employee');
  assert.equal(employee.status, 200);
  assert.match(employee.cookie, /HttpOnly/i);
  assert.match(employee.cookie, /SameSite=Strict/i);
  const employeeCookie = employee.cookie.split(';')[0];
  assert.equal((await request('/admin/products', { cookie: employeeCookie })).status, 403);
  assert.equal((await request('/employee/dashboard', { cookie: employeeCookie })).data.profile.employeeId, 'TEST-01');
  const loginAdmin = await login('admin@example.com', 'admin');
  assert.equal(loginAdmin.status, 200);
  const admin = loginAdmin.cookie.split(';')[0];

  const fields = { name: 'Test Buyer', email: 'buyer@example.com', company: 'Testing Company', phone: '+1 312 555 0131',
    productInterest: initial.data.items[0].slug, applicationDetails: 'Tape for test vehicle trim.', expectedQuantity: '12 rolls' };
  const headers = { 'Idempotency-Key': randomUUID(), Origin: [...config.origins][0] };
  const [one, two] = await Promise.all([
    request('/enquiries', { method: 'POST', headers, body: fields }),
    request('/enquiries', { method: 'POST', headers, body: fields })
  ]);
  assert.deepEqual([one.status, two.status].sort(), [200, 201]);
  assert.equal(one.data.id, two.data.id);
  assert.equal(await Enquiry.countDocuments(), 1);
  assert.equal((await request('/enquiries', { method: 'POST', headers, body: { ...fields, expectedQuantity: '5 rolls' } })).status, 409);
  assert.equal((await request('/admin/enquiries', { cookie: admin })).data.items.length, 1);
  assert.equal((await request('/admin/enquiries/' + one.data.id, { method: 'PATCH', cookie: admin, body: { status: 'Contacted' } })).data.enquiry.status, 'Contacted');

  const product = { name: 'Test tape', slug: 'test-tape', category: 'TEST', description: 'Disposable test listing.', status: 'active', images: ['/assets/test.webp'] };
  const created = await request('/admin/products', { method: 'POST', cookie: admin, body: product });
  assert.equal(created.status, 201);
  assert.equal((await request('/products')).data.items.length, 6);
  const saved = await request('/admin/products/' + created.data.product._id, { method: 'PATCH', cookie: admin, body: { ...product, status: 'inactive' } });
  assert.equal(saved.data.product.status, 'inactive');
  assert.equal((await request('/products')).data.items.length, 5);

  const content = { intro: 'This is updated test content.', contact: 'This is a test contact message.', announcement: 'This is an internal test announcement.' };
  assert.equal((await request('/admin/content', { method: 'PUT', cookie: admin, body: content })).status, 200);
  assert.deepEqual((await request('/content')).data, { intro: content.intro, contact: content.contact });
  assert.equal((await request('/employee/dashboard', { cookie: employeeCookie })).data.announcement, content.announcement);
  assert.equal((await request('/auth/logout', { method: 'POST', cookie: admin })).status, 200);
  assert.equal((await request('/admin/dashboard', { cookie: admin })).status, 401);
});
