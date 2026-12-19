import mongoose from 'mongoose';

const bookingItemSchema = new mongoose.Schema({
  ticketTypeId: { type: mongoose.Schema.Types.ObjectId, ref: 'TicketType', required: true },
  quantity: { type: Number, required: true, min: 1 },
  unitPricePaise: { type: Number, required: true, min: 0 },
}, { _id: false });

const bookingSchema = new mongoose.Schema({
  eventId: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
<<<<<<< Updated upstream
=======
  customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', default: null },
>>>>>>> Stashed changes
  customerName: { type: String, required: true, trim: true },
  mobile: { type: String, required: true },
  address: { type: String, required: true, trim: true },
  items: { type: [bookingItemSchema], required: true },
  amountPaise: { type: Number, required: true, min: 0 },
  status: { type: String, enum: ['reserved', 'payment_pending', 'paid', 'expired', 'failed', 'cancelled', 'refunded', 'refund_required'], default: 'reserved' },
  paidAt: Date,
  expiresAt: { type: Date, required: true },
  accessTokenHash: { type: String, required: true, unique: true },
  requestKeyHash: { type: String, required: true, unique: true },
  requestHash: { type: String, required: true },
  paymentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Payment' },
}, { timestamps: true });

bookingSchema.index({ eventId: 1, createdAt: -1 });
<<<<<<< Updated upstream
=======
bookingSchema.index({ customerId: 1, createdAt: -1 });
>>>>>>> Stashed changes
bookingSchema.index({ status: 1, expiresAt: 1 });

export default mongoose.models.Booking || mongoose.model('Booking', bookingSchema);
