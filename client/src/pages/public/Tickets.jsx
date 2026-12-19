import { useEffect, useState } from 'react';
import { getTickets } from '../../api/bookings.js';
import Card from '../../components/Card.jsx';
import ErrorState from '../../components/ErrorState.jsx';
import LoadingState from '../../components/LoadingState.jsx';

export default function Tickets({ bookingId }) {
  const accessToken = new URLSearchParams(window.location.hash.slice(1)).get('access');
  const [tickets, setTickets] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
<<<<<<< Updated upstream
    if (!accessToken) { setError('This ticket link is missing its booking access token.'); return; }
=======
>>>>>>> Stashed changes
    let active = true;
    getTickets(bookingId, accessToken).then((data) => { if (active) setTickets(data); }).catch((requestError) => { if (active) setError(requestError.message); });
    return () => { active = false; };
  }, [bookingId, accessToken]);

  if (error) return <ErrorState title="Tickets unavailable" message={error} />;
  if (!tickets) return <LoadingState message="Loading tickets..." />;

  return <div className="tickets-page"><a className="nav-link" href={`/bookings/${bookingId}${window.location.hash}`}>← Booking Status</a><h1 className="page-title">My Tickets</h1>
    {tickets.length ? <div className="ticket-grid">{tickets.map((ticket) => <Card key={ticket.id}><p className="public-date">{ticket.ticketCode}</p><p>Status: {ticket.status.replace('_', ' ')}</p><a className="ui-button ui-button--primary" href={`/bookings/${bookingId}/tickets/${ticket.id}${window.location.hash}`}>View Ticket</a></Card>)}</div> : <Card><p className="muted">No tickets are available for this booking.</p></Card>}
  </div>;
}
