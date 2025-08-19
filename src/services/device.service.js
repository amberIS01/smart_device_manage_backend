const Device = require('../models/Device.model');
const DeviceLog = require('../models/DeviceLog.model');
const AppError = require('../utils/AppError');

class DeviceService {
  async createDevice(userId, deviceData) {
    const device = await Device.create({
      ...deviceData,
      ownerId: userId
    });
    return device;
  }

  async getDevices(userId, filters = {}) {
    const query = { ownerId: userId };
    
    if (filters.type) {
      query.type = filters.type;
    }
    
    if (filters.status) {
      query.status = filters.status;
    }
    
    const devices = await Device.find(query).sort('-createdAt');
    return devices;
  }

  async getDevice(userId, deviceId) {
    const device = await Device.findOne({ _id: deviceId, ownerId: userId });
    
    if (!device) {
      throw new AppError('Device not found', 404);
    }
    
    return device;
  }

  async updateDevice(userId, deviceId, updateData) {
    const device = await Device.findOneAndUpdate(
      { _id: deviceId, ownerId: userId },
      { ...updateData, updatedAt: Date.now() },
      { new: true, runValidators: true }
    );
    
    if (!device) {
      throw new AppError('Device not found', 404);
    }
    
    return device;
  }

  async deleteDevice(userId, deviceId) {
    const device = await Device.findOneAndDelete({ _id: deviceId, ownerId: userId });
    
    if (!device) {
      throw new AppError('Device not found', 404);
    }
    
    // Also delete associated logs
    await DeviceLog.deleteMany({ deviceId });
    
    return device;
  }

  async heartbeat(userId, deviceId, status = 'active') {
    const device = await Device.findOneAndUpdate(
      { _id: deviceId, ownerId: userId },
      { 
        lastActiveAt: Date.now(),
        status,
        updatedAt: Date.now()
      },
      { new: true }
    );
    
    if (!device) {
      throw new AppError('Device not found', 404);
    }
    
    return device;
  }

  async createLog(userId, deviceId, logData) {
    // Verify device ownership
    const device = await Device.findOne({ _id: deviceId, ownerId: userId });
    if (!device) {
      throw new AppError('Device not found', 404);
    }
    
    const log = await DeviceLog.create({
      deviceId,
      ...logData
    });
    
    return log;
  }

  async getLogs(userId, deviceId, options = {}) {
    // Verify device ownership
    const device = await Device.findOne({ _id: deviceId, ownerId: userId });
    if (!device) {
      throw new AppError('Device not found', 404);
    }
    
    const { limit = 10, offset = 0, event } = options;
    const query = { deviceId };
    
    if (event) {
      query.event = event;
    }
    
    const logs = await DeviceLog.find(query)
      .sort('-timestamp')
      .limit(limit)
      .skip(offset);
    
    return logs;
  }

  async getUsage(userId, deviceId, range = '24h') {
    // Verify device ownership
    const device = await Device.findOne({ _id: deviceId, ownerId: userId });
    if (!device) {
      throw new AppError('Device not found', 404);
    }
    
    // Parse range (e.g., '24h' -> 24)
    const hours = parseInt(range.replace('h', ''));
    
    const usage = await DeviceLog.aggregateUsage(deviceId, hours);
    
    return {
      deviceId,
      range,
      totalUnits: usage.total,
      averageUnits: usage.avg,
      minUnits: usage.min,
      maxUnits: usage.max,
      readingsCount: usage.count
    };
  }

  async deactivateInactiveDevices() {
    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    
    const result = await Device.updateMany(
      {
        status: 'active',
        $or: [
          { lastActiveAt: { $lt: twentyFourHoursAgo } },
          { lastActiveAt: null, createdAt: { $lt: twentyFourHoursAgo } }
        ]
      },
      {
        status: 'inactive',
        updatedAt: Date.now()
      }
    );
    
    return result;
  }
}

module.exports = new DeviceService();