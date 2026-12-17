import mongoose from 'mongoose';

const ticketSchema = new mongoose.Schema({
  bookingId: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', required: true },
  eventId: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
  ticketTypeId: { type: mongoose.Schema.Types.ObjectId, ref: 'TicketType', required: true },
  sequence: { type: Number, required: true, min: 0 },
  ticketCode: { type: String, required: true, unique: true },
  qrTokenHash: { type: String, required: true, unique: true },
  status: { type: String, enum: ['valid', 'checked_in', 'cancelled', 'refunded'], default: 'valid' },
  checkedInAt: Date,
}, { timestamps: true });

ticketSchema.index({ bookingId: 1, ticketTypeId: 1, sequence: 1 }, { unique: true });
ticketSchema.index({ eventId: 1, status: 1 });

export default mongoose.models.Ticket || mongoose.model('Ticket', ticketSchema);
