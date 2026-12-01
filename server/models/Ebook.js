import mongoose from 'mongoose';

const chapterSchema = new mongoose.Schema({
  title: { type: String, required: true },
  content: { type: String, required: true }
}, { _id: false });

const tocSchema = new mongoose.Schema({
  chapter: { type: Number, required: true },
  title: { type: String, required: true },
  pages: { type: String, default: '' }
}, { _id: false });

const reviewSchema = new mongoose.Schema({
  name: { type: String, required: true },
  location: { type: String, default: 'Global Reader' },
  rating: { type: Number, default: 5 },
  comment: { type: String, required: true }
}, { _id: false });

const ebookSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  slug: { type: String, trim: true, index: true },
  subtitle: { type: String, default: '' },
  author: { type: String, default: 'RatuFresh Editorial' },
  category: {
    type: String,
    default: 'Business & Strategy',
    trim: true
  },
  coverImage: { type: String, default: '' },
  accentColor: { type: String, default: '#1E293B' },
  pdfUrl: { type: String, default: '' },
  description: { type: String, default: '' },
  keyTakeaways: { type: [String], default: [] },
  tableOfContents: { type: [tocSchema], default: [] },
  chapters: { type: [chapterSchema], default: [] },
  pageCount: { type: Number, default: 96 },
  readingTime: { type: String, default: '40 min read' },
  fileSize: { type: String, default: '2.8 MB' },
  language: { type: String, default: 'English' },
  edition: { type: String, default: '2026 Free Digital Edition' },
  isFree: { type: Boolean, default: false },
  price: { type: String, default: '', trim: true },
  buyUrl: { type: String, default: '', trim: true },
  compareAtValue: { type: String, default: '' },
  rating: { type: Number, default: 4.9 },
  reviewCount: { type: Number, default: 0 },
  reviews: { type: [reviewSchema], default: [] },
  downloadCount: { type: Number, default: 0 },
  featured: { type: Boolean, default: false },
  hideOverlayText: { type: Boolean, default: false },
  published: { type: Boolean, default: true }
}, {
  timestamps: true
});

ebookSchema.set('toJSON', {
  virtuals: true,
  transform: (doc, ret) => {
    ret.id = ret._id.toString();
    delete ret.__v;
    return ret;
  }
});

const Ebook = mongoose.model('Ebook', ebookSchema);
export default Ebook;
