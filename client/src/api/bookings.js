const apiBase = import.meta.env.VITE_API_BASE_URL;

export async function reserveBooking(body, idempotencyKey) {
  const response = await fetch(`${apiBase}/bookings`, {
    method: 'POST',
<<<<<<< Updated upstream
=======
    credentials: 'include',
>>>>>>> Stashed changes
    headers: { 'Content-Type': 'application/json', 'Idempotency-Key': idempotencyKey },
    body: JSON.stringify(body),
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error?.message || 'Unable to reserve tickets');
  return result.data;
}

export async function getBooking(id, accessToken) {
  const response = await fetch(`${apiBase}/bookings/${encodeURIComponent(id)}`, {
<<<<<<< Updated upstream
    headers: { Authorization: `Bearer ${accessToken}` },
=======
    credentials: 'include',
    headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {},
>>>>>>> Stashed changes
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error?.message || 'Unable to load booking');
  return result.data;
}

export async function getTickets(bookingId, accessToken) {
<<<<<<< Updated upstream
  const response = await fetch(`${apiBase}/bookings/${encodeURIComponent(bookingId)}/tickets`, { headers: { Authorization: `Bearer ${accessToken}` } });
=======
  const response = await fetch(`${apiBase}/bookings/${encodeURIComponent(bookingId)}/tickets`, { credentials: 'include', headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {} });
>>>>>>> Stashed changes
  const result = await response.json();
  if (!response.ok) throw new Error(result.error?.message || 'Unable to load tickets');
  return result.data;
}

export async function getTicket(bookingId, ticketId, accessToken) {
<<<<<<< Updated upstream
  const response = await fetch(`${apiBase}/bookings/${encodeURIComponent(bookingId)}/tickets/${encodeURIComponent(ticketId)}`, { headers: { Authorization: `Bearer ${accessToken}` } });
=======
  const response = await fetch(`${apiBase}/bookings/${encodeURIComponent(bookingId)}/tickets/${encodeURIComponent(ticketId)}`, { credentials: 'include', headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {} });
>>>>>>> Stashed changes
  const result = await response.json();
  if (!response.ok) throw new Error(result.error?.message || 'Unable to load ticket');
  return result.data;
}

export async function downloadTicketPdf(bookingId, ticketId, accessToken, ticketCode) {
<<<<<<< Updated upstream
  const response = await fetch(`${apiBase}/bookings/${encodeURIComponent(bookingId)}/tickets/${encodeURIComponent(ticketId)}/pdf`, { headers: { Authorization: `Bearer ${accessToken}` } });
=======
  const response = await fetch(`${apiBase}/bookings/${encodeURIComponent(bookingId)}/tickets/${encodeURIComponent(ticketId)}/pdf`, { credentials: 'include', headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {} });
>>>>>>> Stashed changes
  if (!response.ok) {
    const result = await response.json();
    throw new Error(result.error?.message || 'Unable to download ticket');
  }
  const url = URL.createObjectURL(await response.blob());
  const link = document.createElement('a');
  link.href = url;
  link.download = `holamigoss-${ticketCode}.pdf`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
<<<<<<< Updated upstream
=======

export async function getMyBookings(page = 1) {
  const response = await fetch(`${apiBase}/bookings/mine?page=${page}`, { credentials: 'include' });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error?.message || 'Unable to load bookings');
  return result;
}
>>>>>>> Stashed changes
