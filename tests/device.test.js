const request = require('supertest');
const app = require('../src/app');
const User = require('../src/models/User.model');
const Device = require('../src/models/Device.model');
const { generateToken } = require('../src/utils/jwt');

describe('Device Endpoints', () => {
  let authToken;
  let userId;

  beforeEach(async () => {
    await User.deleteMany({});
    await Device.deleteMany({});

    // Create test user
    const user = await User.create({
      name: 'Test User',
      email: 'test@example.com',
      password: 'password123'
    });
    
    userId = user._id;
    authToken = generateToken(userId);
  });

  describe('POST /api/devices', () => {
    it('should create a new device', async () => {
      const deviceData = {
        name: 'Living Room Light',
        type: 'light',
        status: 'active'
      };

      const response = await request(app)
        .post('/api/devices')
        .set('Authorization', `Bearer ${authToken}`)
        .send(deviceData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.device.name).toBe(deviceData.name);
      expect(response.body.device.type).toBe(deviceData.type);
      expect(response.body.device.ownerId).toBeDefined();
    });

    it('should not create device without authentication', async () => {
      const response = await request(app)
        .post('/api/devices')
        .send({ name: 'Test Device', type: 'light' })
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/devices', () => {
    beforeEach(async () => {
      await Device.create([
        { name: 'Device 1', type: 'light', ownerId: userId },
        { name: 'Device 2', type: 'thermostat', ownerId: userId },
        { name: 'Device 3', type: 'meter', status: 'inactive', ownerId: userId }
      ]);
    });

    it('should get all user devices', async () => {
      const response = await request(app)
        .get('/api/devices')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.count).toBe(3);
      expect(response.body.devices).toHaveLength(3);
    });

    it('should filter devices by type', async () => {
      const response = await request(app)
        .get('/api/devices?type=light')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.count).toBe(1);
      expect(response.body.devices[0].type).toBe('light');
    });

    it('should filter devices by status', async () => {
      const response = await request(app)
        .get('/api/devices?status=inactive')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.count).toBe(1);
      expect(response.body.devices[0].status).toBe('inactive');
    });
  });

  describe('PATCH /api/devices/:id', () => {
    let deviceId;

    beforeEach(async () => {
      const device = await Device.create({
        name: 'Test Device',
        type: 'light',
        ownerId: userId
      });
      deviceId = device._id;
    });

    it('should update device', async () => {
      const response = await request(app)
        .patch(`/api/devices/${deviceId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ name: 'Updated Device', status: 'inactive' })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.device.name).toBe('Updated Device');
      expect(response.body.device.status).toBe('inactive');
    });

    it('should not update non-existent device', async () => {
      const fakeId = '507f1f77bcf86cd799439011';
      await request(app)
        .patch(`/api/devices/${fakeId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ name: 'Updated' })
        .expect(404);
    });
  });

  describe('POST /api/devices/:id/heartbeat', () => {
    let deviceId;

    beforeEach(async () => {
      const device = await Device.create({
        name: 'Test Device',
        type: 'light',
        ownerId: userId
      });
      deviceId = device._id;
    });

    it('should update device heartbeat', async () => {
      const response = await request(app)
        .post(`/api/devices/${deviceId}/heartbeat`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ status: 'active' })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Device heartbeat recorded');
      expect(response.body.last_active_at).toBeDefined();
    });
  });
});