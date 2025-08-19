const deviceService = require('../services/device.service');
const catchAsync = require('../utils/catchAsync');

class DeviceController {
  createDevice = catchAsync(async (req, res) => {
    const device = await deviceService.createDevice(req.user._id, req.body);
    
    res.status(201).json({
      success: true,
      device
    });
  });

  getDevices = catchAsync(async (req, res) => {
    const devices = await deviceService.getDevices(req.user._id, req.query);
    
    res.json({
      success: true,
      count: devices.length,
      devices
    });
  });

  getDevice = catchAsync(async (req, res) => {
    const device = await deviceService.getDevice(req.user._id, req.params.id);
    
    res.json({
      success: true,
      device
    });
  });

  updateDevice = catchAsync(async (req, res) => {
    const device = await deviceService.updateDevice(
      req.user._id,
      req.params.id,
      req.body
    );
    
    res.json({
      success: true,
      device
    });
  });

  deleteDevice = catchAsync(async (req, res) => {
    await deviceService.deleteDevice(req.user._id, req.params.id);
    
    res.json({
      success: true,
      message: 'Device deleted successfully'
    });
  });

  heartbeat = catchAsync(async (req, res) => {
    const device = await deviceService.heartbeat(
      req.user._id,
      req.params.id,
      req.body.status
    );
    
    res.json({
      success: true,
      message: 'Device heartbeat recorded',
      last_active_at: device.lastActiveAt
    });
  });

  createLog = catchAsync(async (req, res) => {
    const log = await deviceService.createLog(
      req.user._id,
      req.params.id,
      req.body
    );
    
    res.status(201).json({
      success: true,
      log
    });
  });

  getLogs = catchAsync(async (req, res) => {
    const logs = await deviceService.getLogs(
      req.user._id,
      req.params.id,
      req.query
    );
    
    res.json({
      success: true,
      logs
    });
  });

  getUsage = catchAsync(async (req, res) => {
    const usage = await deviceService.getUsage(
      req.user._id,
      req.params.id,
      req.query.range
    );
    
    res.json({
      success: true,
      device_id: usage.deviceId,
      [`total_units_last_${usage.range.replace('h', '_hours')}`]: usage.totalUnits
    });
  });
}

module.exports = new DeviceController();