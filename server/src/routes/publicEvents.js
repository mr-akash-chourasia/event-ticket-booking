import { Router } from 'express';
import mongoose from 'mongoose';
import Event from '../models/Event.js';
import TicketType from '../models/TicketType.js';
import { connectDb } from '../config/db.js';

const router = Router();

function publicEvent(event, ticketTypes) {
  return {
    id: event.id,
    title: event.title,
    description: event.description,
    venue: event.venue,
    startsAt: event.startsAt,
    endsAt: event.endsAt,
    salesStartAt: event.salesStartAt,
    salesEndAt: event.salesEndAt,
    imageUrl: event.imageUrl || null,
    ticketTypes: ticketTypes.map((type) => ({
      id: type.id,
      name: type.name,
      pricePaise: type.pricePaise,
      available: Math.max(0, type.capacity - type.sold - type.reserved),
    })),
  };
}

router.get('/', async (request, response, next) => {
  const page = Number(request.query.page ?? 1);
  const limit = Number(request.query.limit ?? 12);
  const search = request.query.search ?? '';
  const date = request.query.date ?? '';
  if (!Number.isSafeInteger(page) || page < 1 || !Number.isSafeInteger(limit) || limit < 1 || limit > 50) return response.status(400).json({ error: { code: 'INVALID_PAGE', message: 'Invalid pagination' } });
  if (typeof search !== 'string' || search.length > 100 || typeof date !== 'string') return response.status(400).json({ error: { code: 'INVALID_FILTER', message: 'Invalid filter' } });
  const filter = { status: 'published', deletedAt: null, startsAt: { $gte: new Date() } };
  if (search.trim()) filter.title = { $regex: search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
  if (date) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return response.status(400).json({ error: { code: 'INVALID_DATE', message: 'Use YYYY-MM-DD' } });
    const dayStart = new Date(`${date}T00:00:00+05:30`);
    if (Number.isNaN(dayStart.getTime()) || new Date(dayStart.getTime() + 330 * 60000).toISOString().slice(0, 10) !== date) return response.status(400).json({ error: { code: 'INVALID_DATE', message: 'Invalid date' } });
    const dayEnd = new Date(dayStart.getTime() + 24 * 60 * 60 * 1000);
    filter.startsAt.$gte = new Date(Math.max(filter.startsAt.$gte.getTime(), dayStart.getTime()));
    filter.startsAt.$lt = dayEnd;
  }

  try {
    await connectDb();
    const [events, total] = await Promise.all([
      Event.find(filter).sort({ startsAt: 1 }).skip((page - 1) * limit).limit(limit),
      Event.countDocuments(filter),
    ]);
    const types = await TicketType.find({ eventId: { $in: events.map((event) => event.id) }, isActive: true }).sort({ pricePaise: 1 });
    const typesByEvent = new Map();
    for (const type of types) {
      const eventId = String(type.eventId);
      if (!typesByEvent.has(eventId)) typesByEvent.set(eventId, []);
      typesByEvent.get(eventId).push(type);
    }
    response.json({ data: events.map((event) => publicEvent(event, typesByEvent.get(event.id) || [])), pagination: { page, limit, total } });
  } catch (error) { next(error); }
});

router.get('/:id', async (request, response, next) => {
  if (!mongoose.isValidObjectId(request.params.id)) return response.status(400).json({ error: { code: 'INVALID_ID', message: 'Invalid event ID' } });
  try {
    await connectDb();
    const event = await Event.findOne({ _id: request.params.id, status: 'published', deletedAt: null });
    if (!event) return response.status(404).json({ error: { code: 'NOT_FOUND', message: 'Event not found' } });
    const types = await TicketType.find({ eventId: event.id, isActive: true }).sort({ pricePaise: 1 });
    response.json({ data: publicEvent(event, types) });
  } catch (error) { next(error); }
});

export default router;
