import mongoose from 'mongoose';

const subscriberSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  name: { type: String, default: '' },
  downloadedBooks: { type: [String], default: [] },
  source: { type: String, default: 'newsletter' }
}, {
  timestamps: true
});

subscriberSchema.set('toJSON', {
  virtuals: true,
  transform: (doc, ret) => {
    ret.id = ret._id.toString();
    delete ret.__v;
    return ret;
  }
});

const Subscriber = mongoose.model('Subscriber', subscriberSchema);
export default Subscriber;
