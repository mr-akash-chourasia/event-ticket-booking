import mongoose from 'mongoose';

export function validateBookingInput(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return 'Booking details are required';
  if (!mongoose.isValidObjectId(body.eventId)) return 'Invalid event ID';
  if (typeof body.customerName !== 'string' || body.customerName.trim().length < 2 || body.customerName.trim().length > 100) return 'Enter a valid full name';
  if (typeof body.mobile !== 'string' || !/^[6-9]\d{9}$/.test(body.mobile.trim())) return 'Enter a valid 10-digit Indian mobile number';
  if (typeof body.address !== 'string' || !body.address.trim() || body.address.trim().length > 300) return 'Enter a valid address';
  if (!Array.isArray(body.items) || body.items.length < 1 || body.items.length > 20) return 'Select 1 to 20 ticket types';
  const ids = new Set();
  for (const item of body.items) {
    if (!item || !mongoose.isValidObjectId(item.ticketTypeId) || !Number.isSafeInteger(item.quantity) || item.quantity < 1) return 'Invalid ticket selection';
    if (ids.has(item.ticketTypeId)) return 'Duplicate ticket type';
    ids.add(item.ticketTypeId);
  }
  return null;
}
