import mongoose from 'mongoose';

const ticketTypeSchema = new mongoose.Schema({
  eventId: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
  name: { type: String, required: true, trim: true },
  pricePaise: { type: Number, required: true, min: 0 },
  capacity: { type: Number, required: true, min: 0 },
  reserved: { type: Number, default: 0, min: 0 },
  sold: { type: Number, default: 0, min: 0 },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

ticketTypeSchema.index({ eventId: 1, name: 1 }, { unique: true });

export default mongoose.models.TicketType || mongoose.model('TicketType', ticketTypeSchema);
