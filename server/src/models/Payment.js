import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema({
  bookingId: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', required: true, unique: true },
  provider: { type: String, enum: ['razorpay'], default: 'razorpay' },
  providerOrderId: { type: String, unique: true, sparse: true },
  providerPaymentId: { type: String, unique: true, sparse: true },
  amountPaise: { type: Number, required: true, min: 0 },
  status: { type: String, enum: ['creating', 'pending', 'captured', 'failed', 'partially_refunded', 'refunded', 'refund_required'], default: 'creating' },
  capturedAt: Date,
  refundedPaise: { type: Number, default: 0, min: 0 },
}, { timestamps: true });

export default mongoose.models.Payment || mongoose.model('Payment', paymentSchema);
