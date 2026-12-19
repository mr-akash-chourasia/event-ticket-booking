import { Router } from 'express';
import mongoose from 'mongoose';
import { FilterError } from '../utils/adminFilters.js';
import { makeCsv } from '../utils/csv.js';
import { getAdminBooking, getAdminReport, listAdminAttendees, listAdminBookings } from '../services/adminRecords.js';

const router = Router();

function handleError(error, response, next) {
  if (error instanceof FilterError) return response.status(400).json({ error: { code: 'INVALID_FILTER', message: error.message } });
  next(error);
}

function sendCsv(response, name, headers, rows) {
  response.set('Content-Type', 'text/csv; charset=utf-8');
  response.set('Content-Disposition', `attachment; filename="holamigoss-${name}.csv"`);
  response.send(makeCsv(headers, rows));
}

router.get('/bookings', async (request, response, next) => {
  try { response.json(await listAdminBookings(request.query)); }
  catch (error) { handleError(error, response, next); }
});

router.get('/bookings/export', async (request, response, next) => {
  try {
    const { data } = await listAdminBookings(request.query, true);
    sendCsv(response, 'bookings', ['Booking ID', 'Customer', 'Mobile', 'Event', 'Tickets', 'Amount (INR)', 'Booking Status', 'Payment Status', 'Created At'],
      data.map((row) => [row.id, row.customerName, row.mobile, row.eventTitle, row.quantity, (row.amountPaise / 100).toFixed(2), row.status, row.paymentStatus, row.createdAt?.toISOString()]));
  } catch (error) { handleError(error, response, next); }
});

router.get('/bookings/:id', async (request, response, next) => {
  if (!mongoose.isValidObjectId(request.params.id)) return response.status(400).json({ error: { code: 'INVALID_ID', message: 'Invalid booking ID' } });
  try {
    const data = await getAdminBooking(request.params.id);
    if (!data) return response.status(404).json({ error: { code: 'NOT_FOUND', message: 'Booking not found' } });
    response.json({ data });
  } catch (error) { next(error); }
});

router.get('/attendees', async (request, response, next) => {
  try { response.json(await listAdminAttendees(request.query)); }
  catch (error) { handleError(error, response, next); }
});

router.get('/attendees/export', async (request, response, next) => {
  try {
    const { data } = await listAdminAttendees(request.query, true);
    sendCsv(response, 'attendees', ['Ticket ID', 'Name', 'Mobile', 'Event', 'Ticket Type', 'Status', 'Checked In At'],
      data.map((row) => [row.ticketCode, row.name, row.mobile, row.eventTitle, row.ticketType, row.status, row.checkedInAt?.toISOString()]));
  } catch (error) { handleError(error, response, next); }
});

router.get('/reports', async (request, response, next) => {
  try { response.json({ data: await getAdminReport(request.query) }); }
  catch (error) { handleError(error, response, next); }
});

router.get('/reports/export', async (request, response, next) => {
  try {
    const { events } = await getAdminReport(request.query);
    sendCsv(response, 'reports', ['Event', 'Revenue (INR)', 'Tickets Sold', 'Checked In'],
      events.map((row) => [row.eventTitle, (row.revenuePaise / 100).toFixed(2), row.ticketsSold, row.checkedIn]));
  } catch (error) { handleError(error, response, next); }
});

export default router;
