import { useEffect, useState } from 'react';
import { getEvents } from '../../api/events.js';
import Button from '../../components/Button.jsx';
import Card from '../../components/Card.jsx';
import ErrorState from '../../components/ErrorState.jsx';
import LoadingState from '../../components/LoadingState.jsx';

const rupees = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });

export default function Events() {
  const [search, setSearch] = useState('');
  const [date, setDate] = useState('');
  const [page, setPage] = useState(1);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    getEvents({ page, search, date }).then((data) => {
      if (active) { setResult(data); setError(''); }
    }).catch((requestError) => { if (active) setError(requestError.message); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [page, search, date]);

  return (
    <div className="public-events">
      <section className="public-hero"><span className="public-eyebrow">HOLAMIGOSS EVENTS</span><h1 className="page-title">Find your next great experience.</h1><p>Discover upcoming events and explore tickets for every occasion.</p></section>
      <div className="public-section-heading"><h2>Upcoming Events</h2><span className="muted">{result?.pagination.total ?? 0} events</span></div>
      <div className="public-filters"><input className="ui-input" type="search" placeholder="Search events" aria-label="Search events" value={search} onChange={(event) => { setPage(1); setSearch(event.target.value); }} /><input className="ui-input" type="date" aria-label="Filter by date" value={date} onChange={(event) => { setPage(1); setDate(event.target.value); }} />{date && <Button variant="ghost" onClick={() => { setPage(1); setDate(''); }}>Clear date</Button>}</div>
      {loading ? <LoadingState message="Loading events..." /> : error ? <ErrorState title="Events unavailable" message={error} /> : result?.data.length ? <div className="public-event-grid">{result.data.map((event) => {
        const availableTypes = event.ticketTypes.filter((type) => type.available > 0);
        const lowestPrice = availableTypes.length ? Math.min(...availableTypes.map((type) => type.pricePaise)) : null;
        return <Card key={event.id} className="public-event-card">
          {event.imageUrl ? <img className="public-event-image" src={event.imageUrl} alt="" /> : <div className="public-event-image public-no-image">Holamigoss</div>}
          <div className="public-event-body"><p className="public-date">{new Date(event.startsAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata' })}</p><h3>{event.title}</h3><p className="muted">{event.venue}</p><div className="public-event-footer"><strong>{lowestPrice === null ? 'Sold out' : `${rupees.format(lowestPrice / 100)} onwards`}</strong><a className="ui-button ui-button--primary" href={`/events/${event.id}`}>View Details</a></div></div>
        </Card>;
      })}</div> : <Card><p className="muted">No upcoming events found.</p></Card>}
      {result?.pagination.total > 12 && <div className="event-pagination"><Button variant="ghost" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</Button><span>Page {page} of {Math.ceil(result.pagination.total / 12)}</span><Button variant="ghost" disabled={page * 12 >= result.pagination.total} onClick={() => setPage(page + 1)}>Next</Button></div>}
    </div>
  );
}
