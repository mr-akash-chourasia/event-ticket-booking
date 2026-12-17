const apiBase = import.meta.env.VITE_API_BASE_URL;

export async function reserveBooking(body, idempotencyKey) {
  const response = await fetch(`${apiBase}/bookings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Idempotency-Key': idempotencyKey },
    body: JSON.stringify(body),
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error?.message || 'Unable to reserve tickets');
  return result.data;
}

export async function getBooking(id, accessToken) {
  const response = await fetch(`${apiBase}/bookings/${encodeURIComponent(id)}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error?.message || 'Unable to load booking');
  return result.data;
}

export async function getTickets(bookingId, accessToken) {
  const response = await fetch(`${apiBase}/bookings/${encodeURIComponent(bookingId)}/tickets`, { headers: { Authorization: `Bearer ${accessToken}` } });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error?.message || 'Unable to load tickets');
  return result.data;
}

export async function getTicket(bookingId, ticketId, accessToken) {
  const response = await fetch(`${apiBase}/bookings/${encodeURIComponent(bookingId)}/tickets/${encodeURIComponent(ticketId)}`, { headers: { Authorization: `Bearer ${accessToken}` } });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error?.message || 'Unable to load ticket');
  return result.data;
}

export async function downloadTicketPdf(bookingId, ticketId, accessToken, ticketCode) {
  const response = await fetch(`${apiBase}/bookings/${encodeURIComponent(bookingId)}/tickets/${encodeURIComponent(ticketId)}/pdf`, { headers: { Authorization: `Bearer ${accessToken}` } });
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
