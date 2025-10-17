import mongoose from 'mongoose';
const FAQSchema = new mongoose.Schema({
  question: { type: String, required: true },
  answer: { type: String, required: true },
  tags: [String],
  updatedAt: { type: Date, default: Date.now }
});
export default mongoose.model('FAQ', FAQSchema);
