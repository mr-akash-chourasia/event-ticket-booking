const apiBase = import.meta.env.VITE_API_BASE_URL;

async function paymentRequest(path, bookingId, accessToken, details = {}) {
  const response = await fetch(`${apiBase}/payments${path}`, {
    method: 'POST',
<<<<<<< Updated upstream
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${accessToken}` },
=======
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}) },
>>>>>>> Stashed changes
    body: JSON.stringify({ bookingId, ...details }),
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error?.message || 'Payment request failed');
  return result.data;
}

export function createPaymentOrder(bookingId, accessToken) {
  return paymentRequest('/orders', bookingId, accessToken);
}

export function reconcilePayment(bookingId, accessToken, details) {
  return paymentRequest('/reconcile', bookingId, accessToken, details);
}
