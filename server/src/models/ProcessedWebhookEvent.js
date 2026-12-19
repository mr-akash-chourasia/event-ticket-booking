import mongoose from 'mongoose';

const processedWebhookEventSchema = new mongoose.Schema({
  provider: { type: String, required: true },
  eventId: { type: String, required: true },
  eventType: { type: String, required: true },
}, { timestamps: true });

processedWebhookEventSchema.index({ provider: 1, eventId: 1 }, { unique: true });

export default mongoose.models.ProcessedWebhookEvent || mongoose.model('ProcessedWebhookEvent', processedWebhookEventSchema);
