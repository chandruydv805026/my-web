import mongoose from 'mongoose';

const downloadLogSchema = new mongoose.Schema({
  email: { type: String, required: true, lowercase: true, trim: true, index: true },
  canonicalEmail: { type: String, required: true, lowercase: true, trim: true, index: true },
  ebookId: { type: String, required: true, index: true },
  bookTitle: { type: String, required: true },
  trafficSource: { type: String, default: 'Direct' },
  utmCampaign: { type: String, default: '' },
  ipAddress: { type: String, default: '' }
}, {
  timestamps: true
});

downloadLogSchema.set('toJSON', {
  virtuals: true,
  transform: (doc, ret) => {
    ret.id = ret._id.toString();
    delete ret.__v;
    return ret;
  }
});

const DownloadLog = mongoose.model('DownloadLog', downloadLogSchema);
export default DownloadLog;
