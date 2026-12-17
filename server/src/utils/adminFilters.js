import mongoose from 'mongoose';

export class FilterError extends Error {}

export function parseEventId(value) {
  if (!value) return null;
  if (typeof value !== 'string' || !mongoose.isValidObjectId(value)) throw new FilterError('Invalid event ID');
  return new mongoose.Types.ObjectId(value);
}

export function parsePagination(query) {
  const page = Number(query.page ?? 1);
  const limit = Number(query.limit ?? 20);
  if (!Number.isSafeInteger(page) || page < 1 || !Number.isSafeInteger(limit) || limit < 1 || limit > 100) throw new FilterError('Invalid pagination');
  return { page, limit };
}

function dayStart(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new FilterError('Use YYYY-MM-DD for dates');
  const date = new Date(`${value}T00:00:00+05:30`);
  if (Number.isNaN(date.getTime()) || new Date(date.getTime() + 330 * 60000).toISOString().slice(0, 10) !== value) throw new FilterError('Invalid date');
  return date;
}

export function parseDateRange(query, defaultDays = 0) {
  const from = query.from ? dayStart(query.from) : defaultDays ? new Date(Date.now() - (defaultDays - 1) * 86400000) : null;
  const to = query.to ? new Date(dayStart(query.to).getTime() + 86400000) : null;
  if (from && to && from >= to) throw new FilterError('Start date must be before end date');
  return { ...(from ? { $gte: from } : {}), ...(to ? { $lt: to } : {}) };
}

export function parseSearch(value) {
  if (!value) return null;
  if (typeof value !== 'string' || value.length > 100) throw new FilterError('Search is too long');
  return { $regex: value.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
}
