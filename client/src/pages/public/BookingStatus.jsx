import { useEffect, useState } from 'react';
import { getBooking } from '../../api/bookings.js';
import Card from '../../components/Card.jsx';
import ErrorState from '../../components/ErrorState.jsx';
import LoadingState from '../../components/LoadingState.jsx';

const rupees = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' });

export default function BookingStatus({ id }) {
  const [booking, setBooking] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const accessToken = new URLSearchParams(window.location.hash.slice(1)).get('access');
    if (!accessToken) { setError('This booking link is missing its access token.'); setLoading(false); return; }
    let active = true;
    getBooking(id, accessToken).then((data) => { if (active) setBooking(data); }).catch((requestError) => { if (active) setError(requestError.message); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);

  if (loading) return <LoadingState message="Loading booking..." />;
  if (error) return <ErrorState title="Booking unavailable" message={error} />;

  return <div className="booking-status-page"><h1 className="page-title">Booking Status</h1><Card>
    <p className="muted">Booking ID: {booking.id}</p>
    <p><strong>Status: {booking.status.replace('_', ' ')}</strong></p>
    <p>Customer: {booking.customerName}</p>
    <p>Tickets: {booking.items.reduce((total, item) => total + item.quantity, 0)}</p>
    <p>Total: {rupees.format(booking.amountPaise / 100)}</p>
    {booking.status === 'reserved' && <p className="muted">Tickets are reserved until {new Date(booking.expiresAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata' })} IST. Payment is not available yet.</p>}
    {booking.status === 'expired' && <p className="ui-error-text">This reservation has expired. Please select tickets again.</p>}
  </Card></div>;
}
