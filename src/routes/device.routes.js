const router = require('express').Router();
const deviceController = require('../controllers/device.controller');
const { protect } = require('../middleware/auth.middleware');
const validate = require('../middleware/validate.middleware');
const {
  createDeviceSchema,
  updateDeviceSchema,
  heartbeatSchema,
  createLogSchema,
  queryLogsSchema,
  usageQuerySchema
} = require('../validators/device.validator');

// All routes require authentication
router.use(protect);

// Device CRUD
router.post('/', validate(createDeviceSchema), deviceController.createDevice);
router.get('/', deviceController.getDevices);
router.get('/:id', deviceController.getDevice);
router.patch('/:id', validate(updateDeviceSchema), deviceController.updateDevice);
router.delete('/:id', deviceController.deleteDevice);

// Device operations
router.post('/:id/heartbeat', validate(heartbeatSchema), deviceController.heartbeat);

// Device logs
router.post('/:id/logs', validate(createLogSchema), deviceController.createLog);
router.get('/:id/logs', validate(queryLogsSchema, 'query'), deviceController.getLogs);

// Device analytics
router.get('/:id/usage', validate(usageQuerySchema, 'query'), deviceController.getUsage);

module.exports = router;