import { connectDb } from '../config/db.js';

export async function getDashboard(days) {
  const database = (await connectDb()).connection.db;
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  const payments = database.collection('payments');
  const tickets = database.collection('tickets');
  const bookings = database.collection('bookings');

  const [totalEvents, ticketsSold, checkedIn, revenueTrend, recentBookings] = await Promise.all([
    database.collection('events').countDocuments({ deletedAt: null }),
    tickets.countDocuments({ status: { $in: ['valid', 'checked_in'] }, createdAt: { $gte: since } }),
    tickets.countDocuments({ status: 'checked_in', checkedInAt: { $gte: since } }),
    payments.aggregate([
      { $match: { status: { $in: ['captured', 'partially_refunded'] } } },
      { $addFields: { revenueDate: { $ifNull: ['$capturedAt', '$updatedAt'] } } },
      { $match: { revenueDate: { $gte: since } } },
      { $addFields: { netAmountPaise: { $subtract: ['$amountPaise', { $ifNull: ['$refundedPaise', 0] }] } } },
      { $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$revenueDate', timezone: 'Asia/Kolkata' } },
        amountPaise: { $sum: '$netAmountPaise' },
      } },
      { $sort: { _id: 1 } },
      { $project: { _id: 0, date: '$_id', amountPaise: 1 } },
    ]).toArray(),
    bookings.aggregate([
      { $match: { createdAt: { $gte: since } } },
      { $sort: { createdAt: -1 } },
      { $limit: 5 },
      { $lookup: { from: 'events', localField: 'eventId', foreignField: '_id', as: 'event' } },
      { $project: {
        _id: 0, id: { $toString: '$_id' }, customerName: 1, amountPaise: 1,
        status: 1, createdAt: 1, eventTitle: { $first: '$event.title' },
      } },
    ]).toArray(),
  ]);

  const dateFormatter = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' });
  const dateKey = (date) => {
    const parts = Object.fromEntries(dateFormatter.formatToParts(date).map(({ type, value }) => [type, value]));
    return `${parts.year}-${parts.month}-${parts.day}`;
  };
  const revenueByDate = new Map(revenueTrend.map((point) => [point.date, point.amountPaise]));
  const dailyRevenue = Array.from({ length: days }, (_, index) => {
    const date = dateKey(new Date(Date.now() - (days - index - 1) * 24 * 60 * 60 * 1000));
    return { date, amountPaise: revenueByDate.get(date) || 0 };
  });

  return {
    periodDays: days,
    totalEvents,
    ticketsSold,
    totalRevenuePaise: revenueTrend.reduce((total, point) => total + point.amountPaise, 0),
    checkedIn,
    revenueTrend: dailyRevenue,
    recentBookings,
  };
}
