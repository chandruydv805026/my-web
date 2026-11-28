import mongoose from 'mongoose';

const siteConfigSchema = new mongoose.Schema({
  key: { type: String, default: 'main', unique: true },
  downloadRule: { type: String, enum: ['multi', 'strict'], default: 'multi' }, // 'multi' = Option B (Recommended), 'strict' = Option A (1 book/email)
  dailyOtpLimit: { type: Number, default: 8 },
  gaMeasurementId: { type: String, default: '' },
  contactEmail: { type: String, default: 'hello@ratufresh.me' }
}, {
  timestamps: true
});

const SiteConfig = mongoose.model('SiteConfig', siteConfigSchema);
export default SiteConfig;
