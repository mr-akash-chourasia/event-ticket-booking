import { useEffect, useState } from 'react';
import { getMyBookings } from '../../api/bookings.js';
import Card from '../../components/Card.jsx';
import ErrorState from '../../components/ErrorState.jsx';
import LoadingState from '../../components/LoadingState.jsx';
import Button from '../../components/Button.jsx';
import { useCustomerAuth } from '../../context/CustomerAuth.jsx';

const rupees = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' });

export default function MyBookings() {
  const { customer, loading } = useCustomerAuth();
  const [page, setPage] = useState(1);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    if (!customer) return;
    let active = true;
    getMyBookings(page).then((data) => { if (active) setResult(data); }).catch((requestError) => { if (active) setError(requestError.message); });
    return () => { active = false; };
  }, [customer, page]);
  if (loading) return <LoadingState message="Checking your account..." />;
  if (!customer) return <ErrorState title="Login required" message="Login to see your account bookings. Guest bookings remain available through their private links." action={<a className="ui-button ui-button--primary" href="/account?returnTo=%2Fbookings">Login or sign up</a>} />;
  if (error) return <ErrorState title="Bookings unavailable" message={error} />;
  if (!result) return <LoadingState message="Loading your bookings..." />;
  return <div className="tickets-page"><h1 className="page-title">My Bookings</h1>
    {result.data.length ? <div className="ticket-grid">{result.data.map((booking) => <Card key={booking.id} title={booking.eventTitle}>
      <p>{booking.startsAt ? new Date(booking.startsAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata' }) : ''} IST</p>
      <p>{booking.quantity} ticket{booking.quantity === 1 ? '' : 's'} · {rupees.format(booking.amountPaise / 100)}</p>
      <p>Status: {booking.status.replace('_', ' ')}</p>
      <a className="ui-button ui-button--primary" href={`/bookings/${booking.id}`}>View Booking</a>
    </Card>)}</div> : <Card><p className="muted">No account bookings yet. Guest bookings use their private access links.</p></Card>}
    {result.pagination.total > 20 && <div className="booking-fields"><Button variant="secondary" disabled={page === 1} onClick={() => { setResult(null); setPage(page - 1); }}>Previous</Button><span>Page {page}</span><Button variant="secondary" disabled={page * 20 >= result.pagination.total} onClick={() => { setResult(null); setPage(page + 1); }}>Next</Button></div>}
  </div>;
}
