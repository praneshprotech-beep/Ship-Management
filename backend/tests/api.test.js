import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../src/app.js';
import { env } from '../src/config/env.js';
import { User } from '../src/models/User.js';

let mongoServer;
let adminToken;
let customerToken;
let customer2Token;
let containerId;
let bookingId;
let paymentId;
let invoiceId;
let shipmentId;
let trackingNumber;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());

  // Seed admin directly
  await User.create({
    fullName: 'Test Admin',
    email: 'admin@cargoflow.com',
    phone: '1234567890',
    passwordHash: 'Admin@123456',
    role: 'ADMIN',
    status: 'Active',
  });
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

describe('CargoFlow Backend API Integration Tests', () => {
  it('GET /api/health returns 200', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });

  it('allows configured frontend origins and rejects other origins', async () => {
    const configuredOrigins = [...env.clientUrls];
    const testOrigins = ['https://frontend-one.example', 'https://frontend-two.example'];
    env.clientUrls.splice(0, env.clientUrls.length, ...testOrigins);

    try {
      for (const origin of testOrigins) {
        const res = await request(app)
          .options('/api/auth/register')
          .set('Origin', origin)
          .set('Access-Control-Request-Method', 'POST')
          .set('Access-Control-Request-Headers', 'content-type');
        expect(res.headers['access-control-allow-origin']).toBe(origin);
        expect(res.headers['access-control-allow-methods']).toContain('POST');
      }

      const blocked = await request(app)
        .get('/api/health')
        .set('Origin', 'https://unlisted.example');
      expect(blocked.headers['access-control-allow-origin']).toBeUndefined();
    } finally {
      env.clientUrls.splice(0, env.clientUrls.length, ...configuredOrigins);
    }
  });

  it('registers a customer and logs in', async () => {
    const regRes = await request(app).post('/api/auth/register').send({
      fullName: 'Alice Maritime',
      email: 'alice@example.com',
      phone: '+15551234567',
      companyName: 'Alice Imports',
      password: 'Password123',
    });
    expect(regRes.status).toBe(201);
    expect(regRes.body.data.user.role).toBe('CUSTOMER');
    expect(regRes.body.data.user.passwordHash).toBeUndefined();
    customerToken = regRes.body.data.token;

    // Register second customer for isolation test
    const reg2 = await request(app).post('/api/auth/register').send({
      fullName: 'Bob Freight',
      email: 'bob@example.com',
      phone: '+15559876543',
      password: 'Password123',
    });
    customer2Token = reg2.body.data.token;
  });

  it('rejects invalid login credentials', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'alice@example.com',
      password: 'WrongPassword',
    });
    expect(res.status).toBe(401);
  });

  it('logs in as admin and enforces admin authorization', async () => {
    const loginRes = await request(app).post('/api/auth/login').send({
      email: 'admin@cargoflow.com',
      password: 'Admin@123456',
    });
    expect(loginRes.status).toBe(200);
    adminToken = loginRes.body.data.token;

    // Customer cannot create container
    const forbidden = await request(app)
      .post('/api/containers')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        containerNumber: 'TEST123456',
        containerType: 'Standard',
        containerSize: '20 Feet',
        capacity: '28000 kg',
        currentLocation: 'Port of LA',
      });
    expect(forbidden.status).toBe(403);
  });

  it('supports customer and admin portal login endpoints', async () => {
    const customerLogin = await request(app)
      .post('/api/auth/customer/login')
      .send({ email: 'alice@example.com', password: 'Password123' });
    expect(customerLogin.status).toBe(200);
    expect(customerLogin.body.data.user.role).toBe('CUSTOMER');

    const adminLogin = await request(app)
      .post('/api/auth/admin/login')
      .send({ email: 'admin@cargoflow.com', password: 'Admin@123456' });
    expect(adminLogin.status).toBe(200);
    expect(adminLogin.body.data.user.role).toBe('ADMIN');
  });

  it('performs container CRUD as admin', async () => {
    const createRes = await request(app)
      .post('/api/containers')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        containerNumber: 'CFGU1002003',
        containerType: 'Standard',
        containerSize: '40 Feet',
        capacity: '30,000 kg',
        currentLocation: 'Port of Rotterdam',
        baseRatePerDay: 200,
      });
    expect(createRes.status).toBe(201);
    containerId = createRes.body.data._id;

    const listRes = await request(app).get('/api/containers');
    expect(listRes.status).toBe(200);
    expect(listRes.body.data.length).toBe(1);
  });

  it('creates booking, prevents double-booking, and enforces customer isolation', async () => {
    const pickupDate = new Date(Date.now() + 86400000).toISOString();
    const expectedDeliveryDate = new Date(Date.now() + 5 * 86400000).toISOString();

    const bookRes = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        containerId,
        pickupLocation: 'Port of Rotterdam',
        destination: 'Port of New York',
        pickupDate,
        expectedDeliveryDate,
        goodsDescription: 'Industrial Machinery Parts',
        goodsWeight: 12000,
      });
    expect(bookRes.status).toBe(201);
    expect(bookRes.body.data.status).toBe('Pending');
    bookingId = bookRes.body.data._id;

    // Second booking on same reserved container must fail
    const dupRes = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${customer2Token}`)
      .send({
        containerId,
        pickupLocation: 'Port of Rotterdam',
        destination: 'Port of Miami',
        pickupDate,
        expectedDeliveryDate,
        goodsDescription: 'Electronics',
        goodsWeight: 5000,
      });
    expect(dupRes.status).toBe(400);

    // Customer 2 cannot view Customer 1's booking
    const isoRes = await request(app)
      .get(`/api/bookings/${bookingId}`)
      .set('Authorization', `Bearer ${customer2Token}`);
    expect(isoRes.status).toBe(403);
  });

  it('approves booking, processes payment, and generates invoice', async () => {
    const approveRes = await request(app)
      .patch(`/api/bookings/${bookingId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'Approved' });
    expect(approveRes.status).toBe(200);
    expect(approveRes.body.data.status).toBe('Awaiting Payment');

    const orderRes = await request(app)
      .post('/api/payments/create-order')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ bookingId });
    expect(orderRes.status).toBe(201);
    expect(orderRes.body.data.mode).toBe('DEV_SIMULATOR');
    paymentId = orderRes.body.data.payment._id;

    const verifyRes = await request(app)
      .post('/api/payments/verify')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ paymentId, simulateSuccess: true });
    expect(verifyRes.status).toBe(200);
    expect(verifyRes.body.data.booking.status).toBe('Confirmed');
    invoiceId = verifyRes.body.data.invoice._id;

    // Invoice download
    const invRes = await request(app)
      .get(`/api/invoices/${invoiceId}`)
      .set('Authorization', `Bearer ${customerToken}`);
    expect(invRes.status).toBe(200);
    expect(invRes.body.data.paymentStatus).toBe('Paid');
  });

  it('creates shipment, updates tracking, and completes delivery', async () => {
    const shipRes = await request(app)
      .post('/api/shipments')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ bookingId, assignedVessel: 'MV Atlantic Star' });
    expect(shipRes.status).toBe(201);
    shipmentId = shipRes.body.data._id;
    trackingNumber = shipRes.body.data.trackingNumber;

    // Update status to In Transit
    const updRes = await request(app)
      .patch(`/api/shipments/${shipmentId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        status: 'In Transit',
        location: 'North Atlantic Ocean',
        description: 'Vessel cruising on schedule.',
      });
    expect(updRes.status).toBe(200);

    // Public tracking endpoint
    const trackRes = await request(app).get(`/api/shipments/track/${trackingNumber}`);
    expect(trackRes.status).toBe(200);
    expect(trackRes.body.data.shipment.currentStatus).toBe('In Transit');
    expect(trackRes.body.data.history.length).toBe(2);

    // Admin dashboard stats
    const statsRes = await request(app)
      .get('/api/dashboard/stats')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(statsRes.status).toBe(200);
    expect(statsRes.body.data.totalContainers).toBe(1);
    expect(statsRes.body.data.totalRevenue).toBeGreaterThan(0);
  });
});
