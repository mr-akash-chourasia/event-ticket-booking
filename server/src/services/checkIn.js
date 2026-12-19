import { createHash } from 'node:crypto';
import mongoose from 'mongoose';
import Booking from '../models/Booking.js';
import Event from '../models/Event.js';
import Ticket from '../models/Ticket.js';
import { connectDb } from '../config/db.js';

export async function checkInTicket(qrToken, eventId) {
  if (typeof qrToken !== 'string' || !/^[A-Za-z0-9_-]{43}$/.test(qrToken)) return { outcome: 'invalid' };
  await connectDb();
  const qrTokenHash = createHash('sha256').update(qrToken).digest('hex');
  const session = await mongoose.startSession();
  let result = { outcome: 'invalid' };

  try {
    await session.withTransaction(async () => {
      result = { outcome: 'invalid' };
      const ticket = await Ticket.findOne({ qrTokenHash }).session(session);
      if (!ticket) return;
      if (String(ticket.eventId) !== eventId) { result = { outcome: 'wrong_event' }; return; }

      const booking = await Booking.findById(ticket.bookingId).session(session);
      if (!booking || booking.status !== 'paid' || ['refunded', 'cancelled'].includes(ticket.status)) return;
      if (ticket.status === 'checked_in') { result = { outcome: 'already_used', checkedInAt: ticket.checkedInAt }; return; }

      const checkedInAt = new Date();
      const updated = await Ticket.findOneAndUpdate(
        { _id: ticket.id, eventId, status: 'valid' },
        { $set: { status: 'checked_in', checkedInAt } },
        { new: true, session },
      );
      if (!updated) return;
      const event = await Event.findById(ticket.eventId).session(session);
      result = { outcome: 'valid', ticketCode: ticket.ticketCode, attendeeName: booking.customerName, eventTitle: event?.title || 'Event', checkedInAt: updated.checkedInAt };
    });
  } finally {
    await session.endSession();
  }
  return result;
}
