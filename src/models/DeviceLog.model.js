const mongoose = require('mongoose');

const deviceLogSchema = new mongoose.Schema({
  deviceId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Device',
    required: true,
    index: true
  },
  event: {
    type: String,
    required: [true, 'Event type is required'],
    trim: true
  },
  value: {
    type: Number,
    required: [true, 'Value is required']
  },
  timestamp: {
    type: Date,
    default: Date.now,
    index: true
  },
  metadata: {
    type: Map,
    of: mongoose.Schema.Types.Mixed,
    default: {}
  }
});

// Compound index for efficient queries
deviceLogSchema.index({ deviceId: 1, timestamp: -1 });
deviceLogSchema.index({ deviceId: 1, event: 1, timestamp: -1 });

// Virtual for formatted ID
deviceLogSchema.virtual('id').get(function() {
  return this._id.toHexString();
});

// Clean up JSON response
deviceLogSchema.set('toJSON', {
  virtuals: true,
  transform: function(doc, ret) {
    delete ret._id;
    delete ret.__v;
    return ret;
  }
});

// Static method for aggregating usage
deviceLogSchema.statics.aggregateUsage = async function(deviceId, hours = 24) {
  const startTime = new Date(Date.now() - hours * 60 * 60 * 1000);
  
  const result = await this.aggregate([
    {
      $match: {
        deviceId: new mongoose.Types.ObjectId(deviceId),
        timestamp: { $gte: startTime },
        event: 'units_consumed'
      }
    },
    {
      $group: {
        _id: null,
        total: { $sum: '$value' },
        count: { $sum: 1 },
        avg: { $avg: '$value' },
        min: { $min: '$value' },
        max: { $max: '$value' }
      }
    }
  ]);
  
  return result[0] || { total: 0, count: 0, avg: 0, min: 0, max: 0 };
};

module.exports = mongoose.model('DeviceLog', deviceLogSchema);