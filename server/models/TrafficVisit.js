import mongoose from 'mongoose';

const trafficVisitSchema = new mongoose.Schema({
  source: { type: String, default: 'Direct', index: true },
  utmMedium: { type: String, default: '' },
  utmCampaign: { type: String, default: '' },
  referrer: { type: String, default: '' },
  landingPath: { type: String, default: '/' }
}, {
  timestamps: true
});

trafficVisitSchema.set('toJSON', {
  virtuals: true,
  transform: (doc, ret) => {
    ret.id = ret._id.toString();
    delete ret.__v;
    return ret;
  }
});

const TrafficVisit = mongoose.model('TrafficVisit', trafficVisitSchema);
export default TrafficVisit;
