import mongoose from 'mongoose';

const adminApiKeySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 80
  },
  keyPrefix: {
    type: String,
    required: true,
    trim: true
  },
  keyHash: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  permissions: {
    type: String,
    default: 'full_admin'
  },
  createdBy: {
    type: String,
    default: 'admin@ratumart.com'
  },
  revoked: {
    type: Boolean,
    default: false
  },
  usageCount: {
    type: Number,
    default: 0
  },
  lastUsedAt: {
    type: Date,
    default: null
  },
  lastUsedIp: {
    type: String,
    default: ''
  }
}, {
  timestamps: true
});

adminApiKeySchema.set('toJSON', {
  virtuals: true,
  transform: (doc, ret) => {
    ret.id = ret._id.toString();
    delete ret.keyHash; // Never expose hash to clients
    delete ret.__v;
    return ret;
  }
});

const AdminApiKey = mongoose.model('AdminApiKey', adminApiKeySchema);
export default AdminApiKey;
