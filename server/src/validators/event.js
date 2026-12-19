import mongoose from 'mongoose';

export function validateEventInput(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return 'Event details are required';
  for (const [field, max] of [['title', 150], ['description', 5000], ['venue', 300]]) {
    if (typeof body[field] !== 'string' || !body[field].trim() || body[field].length > max) return `Invalid ${field}`;
  }
  const dateFields = ['startsAt', 'endsAt', 'salesStartAt', 'salesEndAt'];
  if (dateFields.some((field) => typeof body[field] !== 'string' || !body[field].trim())) return 'Invalid event or sales date';
  const dates = dateFields.map((field) => new Date(body[field]));
  if (dates.some((date) => Number.isNaN(date.getTime()))) return 'Invalid event or sales date';
  if (!(dates[2] < dates[3] && dates[3] <= dates[0] && dates[0] < dates[1])) return 'Sales and event dates are out of order';
  if (!Array.isArray(body.ticketTypes) || body.ticketTypes.length < 1 || body.ticketTypes.length > 20) return 'Add 1 to 20 ticket types';
  const names = new Set();
  for (const type of body.ticketTypes) {
    if (!type || typeof type.name !== 'string' || !type.name.trim() || type.name.length > 80) return 'Invalid ticket type name';
    const name = type.name.trim().toLowerCase();
    if (names.has(name)) return 'Ticket type names must be unique';
    names.add(name);
    if (!Number.isSafeInteger(type.pricePaise) || type.pricePaise < 0 || !Number.isSafeInteger(type.capacity) || type.capacity < 0) return 'Invalid ticket price or capacity';
    if (type.id && !mongoose.isValidObjectId(type.id)) return 'Invalid ticket type ID';
  }
  return null;
}
