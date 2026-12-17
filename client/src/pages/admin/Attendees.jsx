import { useEffect, useState } from 'react';
import { downloadAdminCsv, filterQuery, getAdminEventOptions } from '../../api/adminRecords.js';
import Button from '../../components/Button.jsx';
import Card from '../../components/Card.jsx';
import ErrorState from '../../components/ErrorState.jsx';
import LoadingState from '../../components/LoadingState.jsx';
import { adminRequest } from '../../context/AdminAuth.jsx';

const initialFilters = { search: '', eventId: '', status: '', from: '', to: '' };
const statusLabel = { valid: 'Not checked in', checked_in: 'Checked in', refunded: 'Refunded', cancelled: 'Cancelled' };

export default function Attendees() {
  const [filters, setFilters] = useState(initialFilters);
  const [events, setEvents] = useState([]);
  const [page, setPage] = useState(1);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => { getAdminEventOptions().then(setEvents).catch((requestError) => setError(requestError.message)); }, []);
  useEffect(() => {
    let active = true;
    setLoading(true);
    adminRequest(`/attendees?${filterQuery(filters, page)}`).then((data) => { if (active) { setResult(data); setError(''); } }).catch((requestError) => { if (active) setError(requestError.message); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [filters, page]);

  function updateFilter(key, value) { setPage(1); setFilters((current) => ({ ...current, [key]: value })); }
  async function exportCsv() {
    try { await downloadAdminCsv(`/attendees/export?${filterQuery(filters)}`, 'holamigoss-attendees.csv'); }
    catch (requestError) { setError(requestError.message); }
  }

  return <div className="admin-records"><div className="event-page-heading"><div><h1 className="page-title">Attendees</h1><p className="muted">Ticket holders and check-in status</p></div><Button onClick={exportCsv}>Export CSV</Button></div>
    <div className="admin-record-filters"><input className="ui-input" type="search" placeholder="Search attendee" aria-label="Search attendee" value={filters.search} onChange={(e) => updateFilter('search', e.target.value)} /><select className="ui-input" aria-label="Filter event" value={filters.eventId} onChange={(e) => updateFilter('eventId', e.target.value)}><option value="">All events</option>{events.map((event) => <option key={event.id} value={event.id}>{event.title}</option>)}</select><select className="ui-input" aria-label="Filter check-in status" value={filters.status} onChange={(e) => updateFilter('status', e.target.value)}><option value="">All statuses</option>{Object.entries(statusLabel).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select><label>From <input className="ui-input" type="date" value={filters.from} onChange={(e) => updateFilter('from', e.target.value)} /></label><label>To <input className="ui-input" type="date" value={filters.to} onChange={(e) => updateFilter('to', e.target.value)} /></label></div>
    {error && <ErrorState title="Attendees unavailable" message={error} />}
    {loading ? <LoadingState message="Loading attendees..." /> : result?.data.length ? <Card><div className="dashboard-table-scroll"><table className="dashboard-table"><thead><tr><th>Name</th><th>Mobile</th><th>Event</th><th>Ticket Type</th><th>Ticket ID</th><th>Check-in</th></tr></thead><tbody>{result.data.map((attendee) => <tr key={attendee.id}><td>{attendee.name}</td><td>{attendee.mobile}</td><td>{attendee.eventTitle || 'Event unavailable'}</td><td>{attendee.ticketType || 'Ticket'}</td><td>{attendee.ticketCode}</td><td>{statusLabel[attendee.status] || attendee.status}</td></tr>)}</tbody></table></div></Card> : <Card><p className="muted">No attendees found.</p></Card>}
    {result?.pagination.total > 20 && <div className="event-pagination"><Button variant="ghost" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</Button><span>Page {page} of {Math.ceil(result.pagination.total / 20)}</span><Button variant="ghost" disabled={page * 20 >= result.pagination.total} onClick={() => setPage(page + 1)}>Next</Button></div>}
  </div>;
}
