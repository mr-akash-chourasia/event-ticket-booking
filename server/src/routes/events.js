import { Router } from 'express';
import mongoose from 'mongoose';
import multer from 'multer';
import { v2 as cloudinary } from 'cloudinary';
import Event from '../models/Event.js';
import TicketType from '../models/TicketType.js';
import { connectDb } from '../config/db.js';
import { validateEventInput } from '../validators/event.js';

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_request, file, callback) => callback(null, ['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype)),
});

function fail(response, status, code, message) {
  return response.status(status).json({ error: { code, message } });
}

async function eventData(event) {
  const ticketTypes = await TicketType.find({ eventId: event._id }).sort({ createdAt: 1 }).lean();
  return { ...event.toObject(), id: event.id, ticketTypes: ticketTypes.map(({ _id, ...type }) => ({ ...type, id: String(_id) })) };
}

async function findEvent(request, response) {
  if (!mongoose.isValidObjectId(request.params.id)) {
    fail(response, 400, 'INVALID_ID', 'Invalid event ID');
    return null;
  }
  const event = await Event.findOne({ _id: request.params.id, deletedAt: null });
  if (!event) fail(response, 404, 'NOT_FOUND', 'Event not found');
  return event;
}

router.get('/', async (request, response, next) => {
  try {
    await connectDb();
    const page = Number(request.query.page ?? 1);
    const limit = Number(request.query.limit ?? 12);
    if (!Number.isSafeInteger(page) || page < 1 || !Number.isSafeInteger(limit) || limit < 1 || limit > 50) return fail(response, 400, 'INVALID_PAGE', 'Invalid pagination');
    const status = request.query.status;
    if (status && !['draft', 'published', 'unpublished'].includes(status)) return fail(response, 400, 'INVALID_STATUS', 'Invalid status');
    const search = typeof request.query.search === 'string' ? request.query.search.trim() : '';
    if (search.length > 100) return fail(response, 400, 'INVALID_SEARCH', 'Search is too long');
    const filter = { deletedAt: null, ...(status ? { status } : {}), ...(search ? { title: { $regex: search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' } } : {}) };
    const [events, total] = await Promise.all([
      Event.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
      Event.countDocuments(filter),
    ]);
    response.json({ data: await Promise.all(events.map(eventData)), pagination: { page, limit, total } });
  } catch (error) { next(error); }
});

router.post('/', async (request, response, next) => {
  const problem = validateEventInput(request.body);
  if (problem) return fail(response, 400, 'INVALID_EVENT', problem);
  try {
    await connectDb();
    const { ticketTypes, title, description, venue, startsAt, endsAt, salesStartAt, salesEndAt } = request.body;
    const event = await Event.create({ title, description, venue, startsAt, endsAt, salesStartAt, salesEndAt, createdBy: request.admin.id });
    try {
      await TicketType.insertMany(ticketTypes.map(({ name, pricePaise, capacity }) => ({ eventId: event.id, name, pricePaise, capacity })));
    } catch (error) {
      await TicketType.deleteMany({ eventId: event.id });
      await Event.deleteOne({ _id: event.id });
      throw error;
    }
    response.status(201).json({ data: await eventData(event) });
  } catch (error) { next(error); }
});

router.get('/:id', async (request, response, next) => {
  try {
    await connectDb();
    const event = await findEvent(request, response);
    if (event) response.json({ data: await eventData(event) });
  } catch (error) { next(error); }
});

router.patch('/:id', async (request, response, next) => {
  const problem = validateEventInput(request.body);
  if (problem) return fail(response, 400, 'INVALID_EVENT', problem);
  try {
    await connectDb();
    const event = await findEvent(request, response);
    if (!event) return;
    const existing = await TicketType.find({ eventId: event.id });
    const existingById = new Map(existing.map((type) => [type.id, type]));
    const submitted = new Set();
    for (const type of request.body.ticketTypes) {
      if (type.id && !existingById.has(type.id)) return fail(response, 400, 'INVALID_TICKET_TYPE', 'Ticket type does not belong to this event');
      if (type.id) submitted.add(type.id);
      const current = existingById.get(type.id);
      if (current && type.capacity < current.sold + current.reserved) return fail(response, 409, 'CAPACITY_CONFLICT', 'Capacity is below sold or reserved tickets');
    }
    for (const type of existing) {
      if (!submitted.has(type.id) && (type.sold || type.reserved)) return fail(response, 409, 'TICKET_TYPE_IN_USE', 'Sold or reserved ticket types cannot be removed');
    }
    for (const type of request.body.ticketTypes) {
      if (type.id) {
        await TicketType.updateOne({ _id: type.id, eventId: event.id }, { name: type.name, pricePaise: type.pricePaise, capacity: type.capacity, isActive: true });
      } else {
        await TicketType.create({ eventId: event.id, name: type.name, pricePaise: type.pricePaise, capacity: type.capacity });
      }
    }
    await TicketType.deleteMany({ eventId: event.id, _id: { $in: existing.filter((type) => !submitted.has(type.id)).map((type) => type.id) } });
    Object.assign(event, Object.fromEntries(['title', 'description', 'venue', 'startsAt', 'endsAt', 'salesStartAt', 'salesEndAt'].map((key) => [key, request.body[key]])));
    await event.save();
    response.json({ data: await eventData(event) });
  } catch (error) { next(error); }
});

router.patch('/:id/status', async (request, response, next) => {
  if (!['published', 'unpublished'].includes(request.body?.status)) return fail(response, 400, 'INVALID_STATUS', 'Invalid status');
  try {
    await connectDb();
    const event = await findEvent(request, response);
    if (!event) return;
    if (request.body.status === 'published') {
      const available = await TicketType.exists({ eventId: event.id, isActive: true, capacity: { $gt: 0 } });
      if (!available || !event.imageUrl) return fail(response, 409, 'INCOMPLETE_EVENT', 'Add a banner and available ticket type before publishing');
    }
    event.status = request.body.status;
    await event.save();
    response.json({ data: await eventData(event) });
  } catch (error) { next(error); }
});

router.delete('/:id', async (request, response, next) => {
  try {
    await connectDb();
    const event = await findEvent(request, response);
    if (!event) return;
    event.deletedAt = new Date();
    event.status = 'unpublished';
    await event.save();
    response.status(204).end();
  } catch (error) { next(error); }
});

router.post('/:id/image', (request, response, next) => {
  upload.single('image')(request, response, (error) => {
    if (error) return fail(response, 400, 'INVALID_IMAGE', error.message);
    next();
  });
}, async (request, response, next) => {
  if (!request.file) return fail(response, 400, 'INVALID_IMAGE', 'Upload a JPG, PNG, or WebP image up to 5 MB');
  if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) return fail(response, 503, 'IMAGE_STORAGE_UNAVAILABLE', 'Image storage is not configured');
  try {
    await connectDb();
    const event = await findEvent(request, response);
    if (!event) return;
    cloudinary.config({ cloud_name: process.env.CLOUDINARY_CLOUD_NAME, api_key: process.env.CLOUDINARY_API_KEY, api_secret: process.env.CLOUDINARY_API_SECRET });
    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream({ folder: 'holamigoss/events', resource_type: 'image' }, (error, uploadResult) => error ? reject(error) : resolve(uploadResult));
      stream.end(request.file.buffer);
    });
    const oldPublicId = event.imagePublicId;
    event.imageUrl = result.secure_url;
    event.imagePublicId = result.public_id;
    await event.save();
    if (oldPublicId) cloudinary.uploader.destroy(oldPublicId).catch(() => {});
    response.json({ data: await eventData(event) });
  } catch (error) { next(error); }
});

export default router;
