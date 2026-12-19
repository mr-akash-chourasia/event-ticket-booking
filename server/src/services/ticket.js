import { createHash, createHmac, randomBytes } from 'node:crypto';
import Ticket from '../models/Ticket.js';
import Event from '../models/Event.js';
import TicketType from '../models/TicketType.js';
import { BookingError, getBooking } from './booking.js';

function qrTokenFor(ticketCode) {
  if (!process.env.QR_TOKEN_SECRET) throw new Error('QR_TOKEN_SECRET is not configured');
  return createHmac('sha256', process.env.QR_TOKEN_SECRET).update(`holamigoss-ticket:${ticketCode}`).digest('base64url');
}

export async function issueTickets(booking, session) {
  const operations = [];
  for (const item of booking.items) {
    for (let sequence = 0; sequence < item.quantity; sequence += 1) {
      const ticketCode = `HOL-${randomBytes(12).toString('hex').toUpperCase()}`;
      const qrTokenHash = createHash('sha256').update(qrTokenFor(ticketCode)).digest('hex');
      operations.push({ updateOne: {
        filter: { bookingId: booking._id, ticketTypeId: item.ticketTypeId, sequence },
        update: { $setOnInsert: { bookingId: booking._id, eventId: booking.eventId, ticketTypeId: item.ticketTypeId, sequence, ticketCode, qrTokenHash, status: 'valid' } },
        upsert: true,
      } });
    }
  }
  if (operations.length) await Ticket.bulkWrite(operations, { session });
}

<<<<<<< Updated upstream
export async function listBookingTickets(bookingId, accessToken) {
  const booking = await getBooking(bookingId, accessToken);
=======
export async function listBookingTickets(bookingId, accessToken, customerId = null) {
  const booking = await getBooking(bookingId, accessToken, customerId);
>>>>>>> Stashed changes
  if (!['paid', 'refunded'].includes(booking.status)) throw new BookingError(409, 'TICKETS_UNAVAILABLE', 'Tickets are available after payment confirmation');
  const tickets = await Ticket.find({ bookingId }).sort({ createdAt: 1 }).lean();
  return tickets.map((ticket) => ({ id: String(ticket._id), ticketCode: ticket.ticketCode, ticketTypeId: String(ticket.ticketTypeId), status: ticket.status }));
}

<<<<<<< Updated upstream
export async function getBookingTicket(bookingId, ticketId, accessToken) {
  const booking = await getBooking(bookingId, accessToken);
=======
export async function getBookingTicket(bookingId, ticketId, accessToken, customerId = null) {
  const booking = await getBooking(bookingId, accessToken, customerId);
>>>>>>> Stashed changes
  if (!['paid', 'refunded'].includes(booking.status)) throw new BookingError(409, 'TICKETS_UNAVAILABLE', 'Tickets are available after payment confirmation');
  const ticket = await Ticket.findOne({ _id: ticketId, bookingId });
  if (!ticket) throw new BookingError(404, 'TICKET_NOT_FOUND', 'Ticket not found');
  const [event, ticketType] = await Promise.all([Event.findById(ticket.eventId).lean(), TicketType.findById(ticket.ticketTypeId).lean()]);
  const qrToken = booking.status === 'paid' && ['valid', 'checked_in'].includes(ticket.status) ? qrTokenFor(ticket.ticketCode) : null;
  if (qrToken && createHash('sha256').update(qrToken).digest('hex') !== ticket.qrTokenHash) throw new BookingError(503, 'TICKET_UNAVAILABLE', 'Ticket QR is temporarily unavailable');
  return {
    id: ticket.id,
    ticketCode: ticket.ticketCode,
    status: ticket.status,
    qrToken,
    attendeeName: booking.customerName,
    event: event ? { title: event.title, startsAt: event.startsAt, venue: event.venue, imageUrl: event.imageUrl || null } : null,
    ticketType: ticketType?.name || 'Ticket',
  };
}
