import { useEffect, useState } from 'react';
import { downloadAdminCsv, filterQuery, getAdminEventOptions } from '../../api/adminRecords.js';
import Button from '../../components/Button.jsx';
import Card from '../../components/Card.jsx';
import ErrorState from '../../components/ErrorState.jsx';
import LoadingState from '../../components/LoadingState.jsx';
import Modal from '../../components/Modal.jsx';
import { adminRequest } from '../../context/AdminAuth.jsx';

const rupees = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' });
const initialFilters = { search: '', eventId: '', status: '', from: '', to: '' };

export default function Bookings() {
  const [filters, setFilters] = useState(initialFilters);
  const [events, setEvents] = useState([]);
  const [page, setPage] = useState(1);
  const [result, setResult] = useState(null);
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => { getAdminEventOptions().then(setEvents).catch((requestError) => setError(requestError.message)); }, []);
  useEffect(() => {
    let active = true;
    setLoading(true);
    adminRequest(`/bookings?${filterQuery(filters, page)}`).then((data) => { if (active) { setResult(data); setError(''); } }).catch((requestError) => { if (active) setError(requestError.message); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [filters, page]);

  function updateFilter(key, value) { setPage(1); setFilters((current) => ({ ...current, [key]: value })); }
  async function showDetail(id) {
    try { const response = await adminRequest(`/bookings/${id}`); setDetail(response.data); }
    catch (requestError) { setError(requestError.message); }
  }
  async function exportCsv() {
    try { await downloadAdminCsv(`/bookings/export?${filterQuery(filters)}`, 'holamigoss-bookings.csv'); }
    catch (requestError) { setError(requestError.message); }
  }

  return <div className="admin-records"><div className="event-page-heading"><div><h1 className="page-title">Bookings</h1><p className="muted">All ticket bookings</p></div><Button onClick={exportCsv}>Export CSV</Button></div>
    <div className="admin-record-filters"><input className="ui-input" type="search" placeholder="Search customer" aria-label="Search customer" value={filters.search} onChange={(e) => updateFilter('search', e.target.value)} /><select className="ui-input" aria-label="Filter event" value={filters.eventId} onChange={(e) => updateFilter('eventId', e.target.value)}><option value="">All events</option>{events.map((event) => <option key={event.id} value={event.id}>{event.title}</option>)}</select><select className="ui-input" aria-label="Filter booking status" value={filters.status} onChange={(e) => updateFilter('status', e.target.value)}><option value="">All statuses</option>{['reserved', 'payment_pending', 'paid', 'expired', 'failed', 'cancelled', 'refunded', 'refund_required'].map((status) => <option key={status} value={status}>{status.replace('_', ' ')}</option>)}</select><label>From <input className="ui-input" type="date" value={filters.from} onChange={(e) => updateFilter('from', e.target.value)} /></label><label>To <input className="ui-input" type="date" value={filters.to} onChange={(e) => updateFilter('to', e.target.value)} /></label></div>
    {error && <ErrorState title="Bookings unavailable" message={error} />}
    {loading ? <LoadingState message="Loading bookings..." /> : result?.data.length ? <Card><div className="dashboard-table-scroll"><table className="dashboard-table"><thead><tr><th>Customer</th><th>Event</th><th>Tickets</th><th>Amount</th><th>Status</th><th>Payment</th><th>Action</th></tr></thead><tbody>{result.data.map((booking) => <tr key={booking.id}><td>{booking.customerName}</td><td>{booking.eventTitle}</td><td>{booking.quantity}</td><td>{rupees.format(booking.amountPaise / 100)}</td><td>{booking.status.replace('_', ' ')}</td><td>{booking.paymentStatus.replace('_', ' ')}</td><td><Button variant="secondary" onClick={() => showDetail(booking.id)}>View</Button></td></tr>)}</tbody></table></div></Card> : <Card><p className="muted">No bookings found.</p></Card>}
    {result?.pagination.total > 20 && <div className="event-pagination"><Button variant="ghost" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</Button><span>Page {page} of {Math.ceil(result.pagination.total / 20)}</span><Button variant="ghost" disabled={page * 20 >= result.pagination.total} onClick={() => setPage(page + 1)}>Next</Button></div>}
    {detail && <Modal title="Booking Details" onClose={() => setDetail(null)}><div className="admin-booking-detail"><p><strong>{detail.customerName}</strong> · {detail.mobile}</p><p>{detail.address}</p><p>{detail.event?.title || 'Event unavailable'}</p>{detail.items.map((item, index) => <p key={index}>{item.ticketType} × {item.quantity} · {rupees.format(item.unitPricePaise / 100)} each</p>)}<p><strong>Total: {rupees.format(detail.amountPaise / 100)}</strong></p><p>Status: {detail.status.replace('_', ' ')}</p><p>Payment: {detail.payment?.status?.replace('_', ' ') || 'none'}</p><p className="muted">Booking ID: {detail.id}</p></div></Modal>}
  </div>;
}
