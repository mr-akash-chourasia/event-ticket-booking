import mongoose from 'mongoose';

const eventSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true, trim: true },
  venue: { type: String, required: true, trim: true },
  startsAt: { type: Date, required: true },
  endsAt: { type: Date, required: true },
  salesStartAt: { type: Date, required: true },
  salesEndAt: { type: Date, required: true },
  status: { type: String, enum: ['draft', 'published', 'unpublished'], default: 'draft' },
  imageUrl: String,
  imagePublicId: String,
  deletedAt: { type: Date, default: null },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', required: true },
}, { timestamps: true });

eventSchema.index({ status: 1, startsAt: 1, deletedAt: 1 });
eventSchema.index({ title: 'text', description: 'text' });

export default mongoose.models.Event || mongoose.model('Event', eventSchema);
