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
<<<<<<< Updated upstream
    if (!accessToken) { setError('This booking link is missing its access token.'); setLoading(false); return; }
=======
>>>>>>> Stashed changes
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
    {['reserved', 'payment_pending'].includes(booking.status) && <><p className="muted">Tickets are reserved until {new Date(booking.expiresAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata' })} IST.</p><a className="ui-button ui-button--primary" href={`/bookings/${booking.id}/pay${window.location.hash}`}>Continue to Payment</a></>}
    {booking.status === 'paid' && <><p className="event-notice">Payment confirmed. Your booking is complete.</p><a className="ui-button ui-button--primary" href={`/bookings/${booking.id}/tickets${window.location.hash}`}>View My Tickets</a></>}
    {booking.status === 'expired' && <p className="ui-error-text">This reservation has expired. Please select tickets again.</p>}
    {booking.status === 'refund_required' && <p className="ui-error-text">Payment was captured after ticket availability changed. A refund is required; please contact the event owner.</p>}
    {booking.status === 'refunded' && <><p className="muted">This payment has been refunded. Its tickets are no longer valid.</p><a className="ui-button ui-button--ghost" href={`/bookings/${booking.id}/tickets${window.location.hash}`}>View Tickets</a></>}
  </Card></div>;
}
