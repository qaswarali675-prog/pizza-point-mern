import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';
import { setupTestDB, teardownTestDB, clearTestDB } from './setup.js';
import { Category } from '../src/models/Category.js';
import { Product } from '../src/models/Product.js';
import { Deal } from '../src/models/Deal.js';
import { ShopSettings } from '../src/models/ShopSettings.js';
import { Admin } from '../src/models/Admin.js';

beforeAll(async () => {
  process.env.NODE_ENV = 'test';
  process.env.JWT_SECRET = 'test_secret_key_for_testing_only_32chars';
  process.env.MONGODB_URI = 'mongodb://localhost:27017/test';
  await setupTestDB();
});

afterAll(async () => {
  await teardownTestDB();
});

beforeEach(async () => {
  await clearTestDB();
  // Seed minimal test data
  const cat = await Category.create({ name: 'Pizza', slug: 'pizza', displayOrder: 1 });
  await Product.create({
    id: 1, slug: 'test-pizza', name: 'Test Pizza', category: cat._id, categorySlug: 'pizza',
    basePrice: 500, sizes: [{ id: 'small', name: 'Small', inches: 7, price: 500, available: true }],
    crusts: [{ id: 'classic', name: 'Classic', price: 0, available: true }],
    addOns: [{ id: 'extra-cheese', name: 'Extra Cheese', price: 100, available: true }],
    available: true, popular: true,
  });
  await Deal.create({
    id: 1, slug: 'test-deal', name: 'Test Deal', originalPrice: 1000, dealPrice: 800,
    available: true, featured: true,
    includedItems: [{ name: '1 Pizza', quantity: 1 }],
  });
  await ShopSettings.create({ deliveryCharges: 150, orderingEnabled: true });
});

describe('Health Check', () => {
  it('GET /api/v1/health returns ok', async () => {
    const res = await request(app).get('/api/v1/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe('ok');
  });
});

describe('Categories API', () => {
  it('GET /api/v1/categories returns active categories', async () => {
    const res = await request(app).get('/api/v1/categories');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.length).toBeGreaterThan(0);
    expect(res.body.data[0].slug).toBe('pizza');
  });

  it('GET /api/v1/categories/:slug returns single category', async () => {
    const res = await request(app).get('/api/v1/categories/pizza');
    expect(res.status).toBe(200);
    expect(res.body.data.slug).toBe('pizza');
  });

  it('GET /api/v1/categories/:slug returns 404 for missing', async () => {
    const res = await request(app).get('/api/v1/categories/nonexistent');
    expect(res.status).toBe(404);
  });
});

describe('Products API', () => {
  it('GET /api/v1/products returns products', async () => {
    const res = await request(app).get('/api/v1/products');
    expect(res.status).toBe(200);
    expect(res.body.data.products.length).toBe(1);
    expect(res.body.data.products[0].slug).toBe('test-pizza');
  });

  it('GET /api/v1/products?category=pizza filters by category', async () => {
    const res = await request(app).get('/api/v1/products?category=pizza');
    expect(res.status).toBe(200);
    expect(res.body.data.products.length).toBe(1);
  });

  it('GET /api/v1/products?search=test filters by search', async () => {
    const res = await request(app).get('/api/v1/products?search=test');
    expect(res.status).toBe(200);
    expect(res.body.data.products.length).toBe(1);
  });

  it('GET /api/v1/products/:slug returns single product', async () => {
    const res = await request(app).get('/api/v1/products/test-pizza');
    expect(res.status).toBe(200);
    expect(res.body.data.name).toBe('Test Pizza');
  });

  it('GET /api/v1/products/:slug returns 404 for missing', async () => {
    const res = await request(app).get('/api/v1/products/nonexistent');
    expect(res.status).toBe(404);
  });
});

describe('Deals API', () => {
  it('GET /api/v1/deals returns active deals', async () => {
    const res = await request(app).get('/api/v1/deals');
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBe(1);
    expect(res.body.data[0].slug).toBe('test-deal');
  });

  it('GET /api/v1/deals/:slug returns single deal', async () => {
    const res = await request(app).get('/api/v1/deals/test-deal');
    expect(res.status).toBe(200);
    expect(res.body.data.name).toBe('Test Deal');
  });
});

describe('Settings API', () => {
  it('GET /api/v1/settings/public returns public settings', async () => {
    const res = await request(app).get('/api/v1/settings/public');
    expect(res.status).toBe(200);
    expect(res.body.data.shopName).toBeDefined();
    expect(res.body.data.deliveryCharges).toBe(150);
  });
});

describe('Order Creation API', () => {
  const validOrder = {
    orderType: 'delivery',
    customer: { name: 'Test User', phone: '03001234567' },
    address: { city: 'Lahore', area: 'DHA', houseNumber: '123' },
    paymentMethod: 'cash_on_delivery',
    items: [{ type: 'product', productId: 1, quantity: 1, size: 'small', crust: 'classic', addOns: [] }],
  };

  it('POST /api/v1/orders creates order successfully', async () => {
    const res = await request(app).post('/api/v1/orders').send(validOrder);
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.orderId).toMatch(/^PP-\d{8}-[A-F0-9]{6}$/);
    expect(res.body.data.status).toBe('Pending');
    expect(res.body.data.pricing.total).toBe(500 + 150); // product + delivery
  });

  it('POST /api/v1/orders with takeaway has no delivery fee', async () => {
    const res = await request(app).post('/api/v1/orders').send({
      ...validOrder,
      orderType: 'takeaway',
      paymentMethod: 'cash_at_pickup',
      address: undefined,
    });
    expect(res.status).toBe(201);
    expect(res.body.data.pricing.deliveryCharges).toBe(0);
    expect(res.body.data.pricing.total).toBe(500);
  });

  it('POST /api/v1/orders rejects invalid phone', async () => {
    const res = await request(app).post('/api/v1/orders').send({
      ...validOrder,
      customer: { name: 'Test', phone: '12345' },
    });
    expect(res.status).toBe(400);
  });

  it('POST /api/v1/orders rejects missing address for delivery', async () => {
    const res = await request(app).post('/api/v1/orders').send({
      ...validOrder,
      address: undefined,
    });
    expect(res.status).toBe(400);
  });

  it('POST /api/v1/orders rejects invalid product ID', async () => {
    const res = await request(app).post('/api/v1/orders').send({
      ...validOrder,
      items: [{ type: 'product', productId: 999, quantity: 1 }],
    });
    expect(res.status).toBe(400);
  });

  it('POST /api/v1/orders rejects invalid size', async () => {
    const res = await request(app).post('/api/v1/orders').send({
      ...validOrder,
      items: [{ type: 'product', productId: 1, quantity: 1, size: 'invalid-size' }],
    });
    expect(res.status).toBe(400);
  });

  it('POST /api/v1/orders calculates add-on prices server-side', async () => {
    const res = await request(app).post('/api/v1/orders').send({
      ...validOrder,
      items: [{ type: 'product', productId: 1, quantity: 1, size: 'small', crust: 'classic', addOns: ['extra-cheese'] }],
    });
    expect(res.status).toBe(201);
    // 500 (size) + 100 (add-on) + 150 (delivery) = 750
    expect(res.body.data.pricing.total).toBe(750);
  });

  it('POST /api/v1/orders with idempotencyKey returns same order on retry', async () => {
    const orderWithKey = { ...validOrder, idempotencyKey: 'test-key-12345' };
    const res1 = await request(app).post('/api/v1/orders').send(orderWithKey);
    const res2 = await request(app).post('/api/v1/orders').send(orderWithKey);
    expect(res1.status).toBe(201);
    expect(res2.status).toBe(200);
    expect(res2.body.data.orderId).toBe(res1.body.data.orderId);
    expect(res2.body.data.isDuplicate).toBe(true);
  });

  it('POST /api/v1/orders rejects idempotency key reuse with different data', async () => {
    const orderWithKey = { ...validOrder, idempotencyKey: 'test-key-67890' };
    await request(app).post('/api/v1/orders').send(orderWithKey);
    const res = await request(app).post('/api/v1/orders').send({
      ...orderWithKey,
      customer: { name: 'Different Name', phone: '03001234567' },
    });
    expect(res.status).toBe(409);
  });
});

describe('Cart Validation API', () => {
  it('POST /api/v1/cart/validate returns item statuses', async () => {
    const res = await request(app).post('/api/v1/cart/validate').send({
      items: [{ type: 'product', productId: 1, quantity: 1, size: 'small' }],
    });
    expect(res.status).toBe(200);
    expect(res.body.data.allAvailable).toBe(true);
    expect(res.body.data.items[0].status).toBe('available');
  });

  it('POST /api/v1/cart/validate marks unavailable items', async () => {
    const res = await request(app).post('/api/v1/cart/validate').send({
      items: [{ type: 'product', productId: 999, quantity: 1 }],
    });
    expect(res.status).toBe(200);
    expect(res.body.data.allAvailable).toBe(false);
    expect(res.body.data.items[0].status).toBe('unavailable');
  });
});

describe('Admin Auth API', () => {
  beforeEach(async () => {
    await Admin.create({ name: 'Admin', email: 'admin@test.com', passwordHash: 'password123', role: 'admin' });
  });

  it('POST /api/v1/admin/auth/login succeeds with valid credentials', async () => {
    const res = await request(app)
      .post('/api/v1/admin/auth/login')
      .send({ email: 'admin@test.com', password: 'password123' });
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.admin.email).toBe('admin@test.com');
  });

  it('POST /api/v1/admin/auth/login fails with wrong password', async () => {
    const res = await request(app)
      .post('/api/v1/admin/auth/login')
      .send({ email: 'admin@test.com', password: 'wrongpassword' });
    expect(res.status).toBe(401);
  });

  it('GET /api/v1/admin/auth/me requires auth', async () => {
    const res = await request(app).get('/api/v1/admin/auth/me');
    expect(res.status).toBe(401);
  });

  it('GET /api/v1/admin/auth/me works with valid token', async () => {
    const loginRes = await request(app)
      .post('/api/v1/admin/auth/login')
      .send({ email: 'admin@test.com', password: 'password123' });
    const token = loginRes.headers['set-cookie'][0].split(';')[0];

    const res = await request(app)
      .get('/api/v1/admin/auth/me')
      .set('Cookie', token);
    expect(res.status).toBe(200);
    expect(res.body.data.admin.email).toBe('admin@test.com');
  });
});

describe('Admin Protected APIs', () => {
  let authCookie;

  beforeEach(async () => {
    await Admin.create({ name: 'Admin', email: 'admin@test.com', passwordHash: 'password123', role: 'admin' });
    const loginRes = await request(app)
      .post('/api/v1/admin/auth/login')
      .send({ email: 'admin@test.com', password: 'password123' });
    authCookie = loginRes.headers['set-cookie'][0].split(';')[0];
  });

  it('GET /api/v1/admin/categories requires auth', async () => {
    const res = await request(app).get('/api/v1/admin/categories');
    expect(res.status).toBe(401);
  });

  it('GET /api/v1/admin/categories works with auth', async () => {
    const res = await request(app).get('/api/v1/admin/categories').set('Cookie', authCookie);
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBe(1);
  });

  it('GET /api/v1/admin/products works with auth', async () => {
    const res = await request(app).get('/api/v1/admin/products').set('Cookie', authCookie);
    expect(res.status).toBe(200);
    expect(res.body.data.products.length).toBe(1);
  });

  it('GET /api/v1/admin/orders works with auth', async () => {
    const res = await request(app).get('/api/v1/admin/orders').set('Cookie', authCookie);
    expect(res.status).toBe(200);
  });

  it('GET /api/v1/admin/dashboard/summary works with auth', async () => {
    const res = await request(app).get('/api/v1/admin/dashboard/summary').set('Cookie', authCookie);
    expect(res.status).toBe(200);
    expect(res.body.data.orders).toBeDefined();
  });
});

describe('Order Status Transitions', () => {
  let authCookie;
  let orderId;

  beforeEach(async () => {
    await Admin.create({ name: 'Admin', email: 'admin@test.com', passwordHash: 'password123', role: 'admin' });
    const loginRes = await request(app)
      .post('/api/v1/admin/auth/login')
      .send({ email: 'admin@test.com', password: 'password123' });
    authCookie = loginRes.headers['set-cookie'][0].split(';')[0];

    // Create an order
    const orderRes = await request(app).post('/api/v1/orders').send({
      orderType: 'delivery',
      customer: { name: 'Test', phone: '03001234567' },
      address: { city: 'Lahore', area: 'DHA', houseNumber: '1' },
      paymentMethod: 'cash_on_delivery',
      items: [{ type: 'product', productId: 1, quantity: 1, size: 'small' }],
    });
    orderId = orderRes.body.data.orderId;
  });

  it('Pending -> Confirmed is valid', async () => {
    const order = await (await import('../src/models/Order.js')).Order.findOne({ orderId });
    const res = await request(app)
      .patch(`/api/v1/admin/orders/${order._id}/status`)
      .set('Cookie', authCookie)
      .send({ status: 'Confirmed' });
    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe('Confirmed');
  });

  it('Pending -> Completed is invalid', async () => {
    const order = await (await import('../src/models/Order.js')).Order.findOne({ orderId });
    const res = await request(app)
      .patch(`/api/v1/admin/orders/${order._id}/status`)
      .set('Cookie', authCookie)
      .send({ status: 'Completed' });
    expect(res.status).toBe(400);
  });
});
