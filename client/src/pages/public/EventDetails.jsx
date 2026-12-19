import { useEffect, useState } from 'react';
import { getEvent } from '../../api/events.js';
import Card from '../../components/Card.jsx';
import ErrorState from '../../components/ErrorState.jsx';
import LoadingState from '../../components/LoadingState.jsx';

const rupees = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' });

export default function EventDetails({ id }) {
  const [event, setEvent] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getEvent(id).then(({ data }) => { if (active) setEvent(data); }).catch((requestError) => { if (active) setError(requestError.message); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);

  if (loading) return <LoadingState message="Loading event..." />;
  if (error) return <ErrorState title="Event unavailable" message={error} action={<a className="ui-button ui-button--secondary" href="/">Browse Events</a>} />;

  return <article className="public-detail">
    <a className="nav-link" href="/">← All Events</a>
    {event.imageUrl ? <img className="public-detail-banner" src={event.imageUrl} alt="" /> : <div className="public-detail-banner public-no-image">Holamigoss</div>}
    <div className="public-detail-content"><div><h1 className="page-title">{event.title}</h1><p className="public-detail-description">{event.description}</p><Card title="Event Information"><dl className="public-facts"><div><dt>Date & Time</dt><dd>{new Date(event.startsAt).toLocaleString('en-IN', { dateStyle: 'full', timeStyle: 'short', timeZone: 'Asia/Kolkata' })} – {new Date(event.endsAt).toLocaleTimeString('en-IN', { timeStyle: 'short', timeZone: 'Asia/Kolkata' })} IST</dd></div><div><dt>Venue</dt><dd>{event.venue}</dd></div></dl></Card></div>
<<<<<<< Updated upstream
    <Card title="Ticket Types"><div className="public-ticket-list">{event.ticketTypes.length ? event.ticketTypes.map((type) => <div className="public-ticket-row" key={type.id}><div><strong>{type.name}</strong><span className="muted">{type.available > 0 ? `${type.available} available` : 'Sold out'}</span></div><strong>{rupees.format(type.pricePaise / 100)}</strong></div>) : <p className="muted">No tickets are available.</p>}</div><a className="ui-button ui-button--primary public-book-link" href={`/events/${event.id}/book`}>Book Tickets</a></Card></div>
=======
    <Card title="Ticket Types"><div className="public-ticket-list">{event.ticketTypes.length ? event.ticketTypes.map((type) => <div className="public-ticket-row" key={type.id}><div><strong>{type.name}</strong><span className="muted">{type.available > 0 ? `${type.available} available` : 'Sold out'}</span></div><strong>{rupees.format(type.pricePaise / 100)}</strong></div>) : <p className="muted">No tickets are available.</p>}</div><a className="ui-button ui-button--primary public-book-link" href={`/events/${event.id}/checkout`}>Book Tickets</a></Card></div>
>>>>>>> Stashed changes
  </article>;
}
