import { Router } from 'express';
import mongoose from 'mongoose';
import { rateLimit } from 'express-rate-limit';
import { BookingError, createBooking, getBooking } from '../services/booking.js';
import { validateBookingInput } from '../validators/booking.js';
import { getBookingTicket, listBookingTickets } from '../services/ticket.js';
import { createTicketPdf } from '../services/ticketPdf.js';
<<<<<<< Updated upstream
=======
import Booking from '../models/Booking.js';
import Event from '../models/Event.js';
import { requireCustomer } from '../middleware/customerSession.js';
>>>>>>> Stashed changes

const router = Router();
const createLimit = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: 'draft-7', legacyHeaders: false });
const lookupLimit = rateLimit({ windowMs: 15 * 60 * 1000, limit: 60, standardHeaders: 'draft-7', legacyHeaders: false });

router.post('/', createLimit, async (request, response, next) => {
  const problem = validateBookingInput(request.body);
  if (problem) return response.status(400).json({ error: { code: 'INVALID_BOOKING', message: problem } });
  const key = request.get('Idempotency-Key');
  if (!key || !/^[a-zA-Z0-9_-]{20,128}$/.test(key)) return response.status(400).json({ error: { code: 'INVALID_KEY', message: 'A valid request key is required' } });
  try {
<<<<<<< Updated upstream
    const data = await createBooking(request.body, key);
=======
    const data = await createBooking(request.body, key, request.customer?.id || null);
>>>>>>> Stashed changes
    response.status(201).json({ data });
  } catch (error) {
    if (error instanceof BookingError) return response.status(error.status).json({ error: { code: error.code, message: error.message } });
    next(error);
  }
});

<<<<<<< Updated upstream
async function lookup(request, response, next) {
  if (!mongoose.isValidObjectId(request.params.id)) return response.status(400).json({ error: { code: 'INVALID_ID', message: 'Invalid booking ID' } });
  const token = request.get('Authorization')?.match(/^Bearer ([A-Za-z0-9_-]+)$/)?.[1];
  if (!token) return response.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Booking access token required' } });
  try {
    response.json({ data: await getBooking(request.params.id, token) });
=======
router.get('/mine', lookupLimit, requireCustomer, async (request, response, next) => {
  const page = Number(request.query.page || 1);
  if (!Number.isSafeInteger(page) || page < 1) return response.status(400).json({ error: { code: 'INVALID_PAGE', message: 'Invalid page' } });
  try {
    const [bookings, total] = await Promise.all([
      Booking.find({ customerId: request.customer.id }).sort({ createdAt: -1 }).skip((page - 1) * 20).limit(20).lean(),
      Booking.countDocuments({ customerId: request.customer.id }),
    ]);
    const events = await Event.find({ _id: { $in: bookings.map((booking) => booking.eventId) } }).select('title startsAt').lean();
    const byId = new Map(events.map((event) => [String(event._id), event]));
    response.json({ data: bookings.map((booking) => ({ id: String(booking._id), eventTitle: byId.get(String(booking.eventId))?.title || 'Event', startsAt: byId.get(String(booking.eventId))?.startsAt, quantity: booking.items.reduce((sum, item) => sum + item.quantity, 0), amountPaise: booking.amountPaise, status: booking.status, createdAt: booking.createdAt })), pagination: { page, total, limit: 20 } });
  } catch (error) { next(error); }
});

async function lookup(request, response, next) {
  if (!mongoose.isValidObjectId(request.params.id)) return response.status(400).json({ error: { code: 'INVALID_ID', message: 'Invalid booking ID' } });
  const token = request.get('Authorization')?.match(/^Bearer ([A-Za-z0-9_-]+)$/)?.[1];
  if (!token && !request.customer) return response.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Booking access required' } });
  try {
    response.json({ data: await getBooking(request.params.id, token, request.customer?.id) });
>>>>>>> Stashed changes
  } catch (error) {
    if (error instanceof BookingError) return response.status(error.status).json({ error: { code: error.code, message: error.message } });
    next(error);
  }
}

router.get('/:id', lookupLimit, lookup);
router.get('/:id/status', lookupLimit, lookup);

router.get('/:id/tickets', lookupLimit, async (request, response, next) => {
  if (!mongoose.isValidObjectId(request.params.id)) return response.status(400).json({ error: { code: 'INVALID_ID', message: 'Invalid booking ID' } });
  const token = request.get('Authorization')?.match(/^Bearer ([A-Za-z0-9_-]+)$/)?.[1];
<<<<<<< Updated upstream
  if (!token) return response.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Booking access token required' } });
  try { response.json({ data: await listBookingTickets(request.params.id, token) }); }
=======
  if (!token && !request.customer) return response.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Booking access required' } });
  try { response.json({ data: await listBookingTickets(request.params.id, token, request.customer?.id) }); }
>>>>>>> Stashed changes
  catch (error) { if (error instanceof BookingError) return response.status(error.status).json({ error: { code: error.code, message: error.message } }); next(error); }
});

router.get('/:id/tickets/:ticketId', lookupLimit, async (request, response, next) => {
  if (!mongoose.isValidObjectId(request.params.id) || !mongoose.isValidObjectId(request.params.ticketId)) return response.status(400).json({ error: { code: 'INVALID_ID', message: 'Invalid ticket ID' } });
  const token = request.get('Authorization')?.match(/^Bearer ([A-Za-z0-9_-]+)$/)?.[1];
<<<<<<< Updated upstream
  if (!token) return response.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Booking access token required' } });
  try { response.json({ data: await getBookingTicket(request.params.id, request.params.ticketId, token) }); }
=======
  if (!token && !request.customer) return response.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Booking access required' } });
  try { response.json({ data: await getBookingTicket(request.params.id, request.params.ticketId, token, request.customer?.id) }); }
>>>>>>> Stashed changes
  catch (error) { if (error instanceof BookingError) return response.status(error.status).json({ error: { code: error.code, message: error.message } }); next(error); }
});

router.get('/:id/tickets/:ticketId/pdf', lookupLimit, async (request, response, next) => {
  if (!mongoose.isValidObjectId(request.params.id) || !mongoose.isValidObjectId(request.params.ticketId)) return response.status(400).json({ error: { code: 'INVALID_ID', message: 'Invalid ticket ID' } });
  const token = request.get('Authorization')?.match(/^Bearer ([A-Za-z0-9_-]+)$/)?.[1];
<<<<<<< Updated upstream
  if (!token) return response.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Booking access token required' } });
  try {
    const ticket = await getBookingTicket(request.params.id, request.params.ticketId, token);
=======
  if (!token && !request.customer) return response.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Booking access required' } });
  try {
    const ticket = await getBookingTicket(request.params.id, request.params.ticketId, token, request.customer?.id);
>>>>>>> Stashed changes
    if (!ticket.qrToken) throw new BookingError(409, 'TICKET_UNAVAILABLE', 'This ticket is no longer valid');
    response.set({ 'Content-Type': 'application/pdf', 'Content-Disposition': `attachment; filename="holamigoss-${ticket.ticketCode}.pdf"`, 'Cache-Control': 'private, no-store' });
    response.send(createTicketPdf(ticket));
  } catch (error) {
    if (error instanceof BookingError) return response.status(error.status).json({ error: { code: error.code, message: error.message } });
    next(error);
  }
});

export default router;
