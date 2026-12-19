import { useEffect, useState } from 'react';
import Button from '../../components/Button.jsx';
import Card from '../../components/Card.jsx';
import ErrorState from '../../components/ErrorState.jsx';
import LoadingState from '../../components/LoadingState.jsx';
import { adminRequest } from '../../context/AdminAuth.jsx';

export default function ManageEvents() {
  const [events, setEvents] = useState([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const query = new URLSearchParams({ page: String(page), limit: '12', ...(search ? { search } : {}), ...(status ? { status } : {}) });
    adminRequest(`/events?${query}`).then((result) => {
      if (active) { setEvents(result.data); setTotal(result.pagination.total); setError(''); }
    }).catch((requestError) => { if (active) setError(requestError.message); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [page, search, status, reload]);

  async function changeStatus(event) {
    try {
      await adminRequest(`/events/${event.id}/status`, { method: 'PATCH', body: JSON.stringify({ status: event.status === 'published' ? 'unpublished' : 'published' }) });
      setReload((value) => value + 1);
    } catch (requestError) { setError(requestError.message); }
  }

  async function removeEvent(event) {
    if (!window.confirm(`Delete ${event.title}? This will unpublish it.`)) return;
    try {
      await adminRequest(`/events/${event.id}`, { method: 'DELETE' });
      setReload((value) => value + 1);
    } catch (requestError) { setError(requestError.message); }
  }

  return (
    <div className="event-page">
      <div className="event-page-heading"><div><h1 className="page-title">Manage Events</h1><p className="muted">View and manage all events</p></div><a className="ui-button ui-button--primary" href="/admin/events/new">+ Create Event</a></div>
      <div className="event-filters"><input className="ui-input" type="search" placeholder="Search events..." aria-label="Search events" value={search} onChange={(e) => { setPage(1); setSearch(e.target.value); }} /><select className="ui-input" aria-label="Filter by status" value={status} onChange={(e) => { setPage(1); setStatus(e.target.value); }}><option value="">All statuses</option><option value="draft">Draft</option><option value="published">Published</option><option value="unpublished">Unpublished</option></select></div>
      {error && <ErrorState title="Event action failed" message={error} />}
      {loading ? <LoadingState message="Loading events..." /> : events.length ? <div className="event-grid">{events.map((event) => <Card key={event.id} className="event-list-card">
        {event.imageUrl ? <img className="event-list-image" src={event.imageUrl} alt="" /> : <div className="event-list-image event-no-image">No banner</div>}
        <div className="event-list-body"><span className={`event-status event-status--${event.status}`}>{event.status}</span><h2>{event.title}</h2><p className="muted">{new Date(event.startsAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })} · {event.venue}</p><p className="muted">{event.ticketTypes.length} ticket type(s)</p><div className="event-actions"><a className="ui-button ui-button--secondary" href={`/admin/events/${event.id}`}>Edit</a><Button variant="ghost" onClick={() => changeStatus(event)}>{event.status === 'published' ? 'Unpublish' : 'Publish'}</Button><Button variant="ghost" onClick={() => removeEvent(event)}>Delete</Button></div></div>
      </Card>)}</div> : <Card><p className="muted">No events found.</p></Card>}
      {total > 12 && <div className="event-pagination"><Button variant="ghost" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</Button><span>Page {page} of {Math.ceil(total / 12)}</span><Button variant="ghost" disabled={page * 12 >= total} onClick={() => setPage(page + 1)}>Next</Button></div>}
    </div>
  );
}
