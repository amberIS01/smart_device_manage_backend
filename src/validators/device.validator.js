const Joi = require('joi');

const createDeviceSchema = Joi.object({
  name: Joi.string().trim().min(1).max(100).required(),
  type: Joi.string().valid('light', 'thermostat', 'meter', 'camera', 'sensor', 'other').required(),
  status: Joi.string().valid('active', 'inactive').default('active'),
  metadata: Joi.object().pattern(Joi.string(), Joi.string()).optional()
});

const updateDeviceSchema = Joi.object({
  name: Joi.string().trim().min(1).max(100),
  type: Joi.string().valid('light', 'thermostat', 'meter', 'camera', 'sensor', 'other'),
  status: Joi.string().valid('active', 'inactive'),
  metadata: Joi.object().pattern(Joi.string(), Joi.string())
}).min(1);

const heartbeatSchema = Joi.object({
  status: Joi.string().valid('active', 'inactive').default('active')
});

const createLogSchema = Joi.object({
  event: Joi.string().trim().required(),
  value: Joi.number().required(),
  metadata: Joi.object().optional()
});

const queryLogsSchema = Joi.object({
  limit: Joi.number().integer().min(1).max(100).default(10),
  offset: Joi.number().integer().min(0).default(0),
  event: Joi.string().trim().optional()
});

const usageQuerySchema = Joi.object({
  range: Joi.string().pattern(/^\d+h$/).default('24h')
});

module.exports = {
  createDeviceSchema,
  updateDeviceSchema,
  heartbeatSchema,
  createLogSchema,
  queryLogsSchema,
  usageQuerySchema
};