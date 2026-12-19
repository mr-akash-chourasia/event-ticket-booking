export function validateBookingDetails(details, quantities, ticketTypes) {
  const errors = {};
  const name = details.fullName.trim();
  const address = details.address.trim();

  if (name.length < 2 || name.length > 100) errors.fullName = 'Enter your full name (2–100 characters).';
  if (!/^[6-9]\d{9}$/.test(details.mobile.trim())) errors.mobile = 'Enter a valid 10-digit Indian mobile number.';
  if (!address || address.length > 300) errors.address = 'Enter your address (up to 300 characters).';

  const selected = ticketTypes.filter((type) => (quantities[type.id] || 0) > 0);
  if (!selected.length) errors.tickets = 'Select at least one ticket.';
  if (selected.some((type) => !Number.isSafeInteger(quantities[type.id]) || quantities[type.id] > type.available)) errors.tickets = 'Selected quantity exceeds availability.';

  return errors;
}
