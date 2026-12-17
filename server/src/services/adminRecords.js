import Booking from '../models/Booking.js';
import Event from '../models/Event.js';
import Payment from '../models/Payment.js';
import Ticket from '../models/Ticket.js';
import TicketType from '../models/TicketType.js';
import { connectDb } from '../config/db.js';
import { FilterError, parseDateRange, parseEventId, parsePagination, parseSearch } from '../utils/adminFilters.js';

function bookingFilter(query) {
  const eventId = parseEventId(query.eventId);
  const search = parseSearch(query.search);
  const dates = parseDateRange(query);
  if (query.status && !['reserved', 'payment_pending', 'paid', 'expired', 'failed', 'cancelled', 'refunded', 'refund_required'].includes(query.status)) throw new FilterError('Invalid booking status');
  return { ...(eventId ? { eventId } : {}), ...(query.status ? { status: query.status } : {}), ...(search ? { customerName: search } : {}), ...(Object.keys(dates).length ? { createdAt: dates } : {}) };
}

async function bookingRows(filter, page, limit) {
  const query = Booking.find(filter).sort({ createdAt: -1 });
  if (page) query.skip((page - 1) * limit).limit(limit);
  const bookings = await query.lean();
  const [events, payments] = await Promise.all([
    Event.find({ _id: { $in: bookings.map((booking) => booking.eventId) } }).select('title').lean(),
    Payment.find({ bookingId: { $in: bookings.map((booking) => booking._id) } }).select('bookingId status providerOrderId providerPaymentId').lean(),
  ]);
  const eventNames = new Map(events.map((event) => [String(event._id), event.title]));
  const paymentByBooking = new Map(payments.map((payment) => [String(payment.bookingId), payment]));
  return bookings.map((booking) => {
    const payment = paymentByBooking.get(String(booking._id));
    return {
      id: String(booking._id), customerName: booking.customerName, mobile: booking.mobile,
      eventId: String(booking.eventId), eventTitle: eventNames.get(String(booking.eventId)) || 'Event unavailable',
      quantity: booking.items.reduce((total, item) => total + item.quantity, 0),
      amountPaise: booking.amountPaise, status: booking.status, paymentStatus: payment?.status || 'none',
      createdAt: booking.createdAt,
    };
  });
}

export async function listAdminBookings(query, exportAll = false) {
  await connectDb();
  const filter = bookingFilter(query);
  const { page, limit } = exportAll ? { page: null, limit: null } : parsePagination(query);
  const [data, total] = await Promise.all([bookingRows(filter, page, limit), Booking.countDocuments(filter)]);
  return { data, pagination: { page, limit, total } };
}

export async function getAdminBooking(id) {
  await connectDb();
  const booking = await Booking.findById(id).lean();
  if (!booking) return null;
  const [event, payment, types] = await Promise.all([
    Event.findById(booking.eventId).select('title startsAt venue').lean(),
    Payment.findOne({ bookingId: id }).select('status providerOrderId providerPaymentId capturedAt refundedPaise').lean(),
    TicketType.find({ _id: { $in: booking.items.map((item) => item.ticketTypeId) } }).select('name').lean(),
  ]);
  const names = new Map(types.map((type) => [String(type._id), type.name]));
  return {
    id: String(booking._id), customerName: booking.customerName, mobile: booking.mobile, address: booking.address,
    event: event ? { title: event.title, startsAt: event.startsAt, venue: event.venue } : null,
    items: booking.items.map((item) => ({ ticketType: names.get(String(item.ticketTypeId)) || 'Ticket', quantity: item.quantity, unitPricePaise: item.unitPricePaise })),
    amountPaise: booking.amountPaise, status: booking.status, payment, createdAt: booking.createdAt,
  };
}

function attendeeFilter(query) {
  const eventId = parseEventId(query.eventId);
  const dates = parseDateRange(query);
  const status = query.status;
  if (status && !['valid', 'checked_in', 'refunded', 'cancelled'].includes(status)) throw new FilterError('Invalid check-in status');
  return { ...(eventId ? { eventId } : {}), ...(status ? { status } : {}), ...(Object.keys(dates).length ? { createdAt: dates } : {}) };
}

async function attendeeRows(filter, search, page, limit) {
  const pipeline = [
    { $match: filter },
    { $lookup: { from: 'bookings', localField: 'bookingId', foreignField: '_id', as: 'booking' } },
    { $unwind: '$booking' },
    ...(search ? [{ $match: { 'booking.customerName': search } }] : []),
    { $sort: { createdAt: -1 } },
    ...(page ? [{ $skip: (page - 1) * limit }, { $limit: limit }] : []),
    { $lookup: { from: 'events', localField: 'eventId', foreignField: '_id', as: 'event' } },
    { $lookup: { from: 'tickettypes', localField: 'ticketTypeId', foreignField: '_id', as: 'ticketType' } },
    { $project: {
      _id: 0, id: { $toString: '$_id' }, ticketCode: 1, status: 1, checkedInAt: 1, createdAt: 1,
      name: '$booking.customerName', mobile: '$booking.mobile',
      eventId: { $toString: '$eventId' }, eventTitle: { $first: '$event.title' }, ticketType: { $first: '$ticketType.name' },
    } },
  ];
  return Ticket.aggregate(pipeline);
}

export async function listAdminAttendees(query, exportAll = false) {
  await connectDb();
  const filter = attendeeFilter(query);
  const search = parseSearch(query.search);
  const { page, limit } = exportAll ? { page: null, limit: null } : parsePagination(query);
  const countPipeline = [
    { $match: filter },
    { $lookup: { from: 'bookings', localField: 'bookingId', foreignField: '_id', as: 'booking' } },
    { $unwind: '$booking' },
    ...(search ? [{ $match: { 'booking.customerName': search } }] : []),
    { $count: 'total' },
  ];
  const [data, count] = await Promise.all([attendeeRows(filter, search, page, limit), Ticket.aggregate(countPipeline)]);
  return { data, pagination: { page, limit, total: count[0]?.total || 0 } };
}

export async function getAdminReport(query) {
  await connectDb();
  const eventId = parseEventId(query.eventId);
  const dates = parseDateRange(query, 30);
  const paymentPipeline = [
    { $match: { status: { $in: ['captured', 'partially_refunded'] }, capturedAt: dates } },
    { $lookup: { from: 'bookings', localField: 'bookingId', foreignField: '_id', as: 'booking' } },
    { $unwind: '$booking' },
    ...(eventId ? [{ $match: { 'booking.eventId': eventId } }] : []),
    { $project: { eventId: '$booking.eventId', date: { $dateToString: { format: '%Y-%m-%d', date: '$capturedAt', timezone: 'Asia/Kolkata' } }, amountPaise: { $subtract: ['$amountPaise', { $ifNull: ['$refundedPaise', 0] }] } } },
  ];
  const ticketMatch = { ...(eventId ? { eventId } : {}) };
  const [payments, sold, checkIns, events] = await Promise.all([
    Payment.aggregate(paymentPipeline),
    Ticket.aggregate([{ $match: { ...ticketMatch, status: { $in: ['valid', 'checked_in'] }, createdAt: dates } }, { $group: { _id: '$eventId', count: { $sum: 1 } } }]),
    Ticket.aggregate([{ $match: { ...ticketMatch, status: 'checked_in', checkedInAt: dates } }, { $group: { _id: '$eventId', count: { $sum: 1 } } }]),
    Event.find(eventId ? { _id: eventId } : {}).select('title').sort({ startsAt: -1 }).lean(),
  ]);
  const revenueByEvent = new Map();
  const trend = new Map();
  for (const payment of payments) {
    const key = String(payment.eventId);
    revenueByEvent.set(key, (revenueByEvent.get(key) || 0) + payment.amountPaise);
    trend.set(payment.date, (trend.get(payment.date) || 0) + payment.amountPaise);
  }
  const soldByEvent = new Map(sold.map((row) => [String(row._id), row.count]));
  const checkInsByEvent = new Map(checkIns.map((row) => [String(row._id), row.count]));
  const rows = events.map((event) => ({
    eventId: String(event._id), eventTitle: event.title,
    revenuePaise: revenueByEvent.get(String(event._id)) || 0,
    ticketsSold: soldByEvent.get(String(event._id)) || 0,
    checkedIn: checkInsByEvent.get(String(event._id)) || 0,
  }));
  return {
    summary: {
      totalRevenuePaise: rows.reduce((total, row) => total + row.revenuePaise, 0),
      ticketsSold: rows.reduce((total, row) => total + row.ticketsSold, 0),
      checkedIn: rows.reduce((total, row) => total + row.checkedIn, 0),
      events: rows.length,
    },
    trend: [...trend].sort(([a], [b]) => a.localeCompare(b)).map(([date, amountPaise]) => ({ date, amountPaise })),
    events: rows,
  };
}
