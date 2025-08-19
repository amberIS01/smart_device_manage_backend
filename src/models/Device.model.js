const mongoose = require('mongoose');

const deviceSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Device name is required'],
    trim: true,
    maxlength: [100, 'Device name cannot exceed 100 characters']
  },
  type: {
    type: String,
    required: [true, 'Device type is required'],
    enum: ['light', 'thermostat', 'meter', 'camera', 'sensor', 'other'],
    lowercase: true
  },
  status: {
    type: String,
    enum: ['active', 'inactive'],
    default: 'active'
  },
  ownerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  lastActiveAt: {
    type: Date,
    default: null
  },
  metadata: {
    type: Map,
    of: String,
    default: {}
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update updatedAt on save
deviceSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Add index for efficient queries
deviceSchema.index({ ownerId: 1, status: 1 });
deviceSchema.index({ type: 1 });
deviceSchema.index({ lastActiveAt: 1 });

// Virtual for formatted ID
deviceSchema.virtual('id').get(function() {
  return this._id.toHexString();
});

// Ensure virtual fields are included in JSON
deviceSchema.set('toJSON', {
  virtuals: true,
  transform: function(doc, ret) {
    delete ret._id;
    delete ret.__v;
    return ret;
  }
});

module.exports = mongoose.model('Device', deviceSchema);