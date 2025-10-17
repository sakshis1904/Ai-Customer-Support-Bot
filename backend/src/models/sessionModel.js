import mongoose from 'mongoose';
const SessionSchema = new mongoose.Schema({
  sessionId: { type: String, required: true, unique: true },
  messages: [
    {
      role: String,
      text: String,
      timestamp: { type: Date, default: Date.now }
    }
  ],
  escalated: { type: Boolean, default: false },
  metadata: Object,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});
export default mongoose.model('Session', SessionSchema);
