import { useEffect, useState } from 'react';
import { downloadAdminCsv, filterQuery, getAdminEventOptions } from '../../api/adminRecords.js';
import Button from '../../components/Button.jsx';
import Card from '../../components/Card.jsx';
import ErrorState from '../../components/ErrorState.jsx';
import LoadingState from '../../components/LoadingState.jsx';
import { adminRequest } from '../../context/AdminAuth.jsx';

const rupees = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' });
const number = new Intl.NumberFormat('en-IN');

export default function Reports() {
  const [filters, setFilters] = useState({ eventId: '', from: '', to: '' });
  const [events, setEvents] = useState([]);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => { getAdminEventOptions().then(setEvents).catch((requestError) => setError(requestError.message)); }, []);
  useEffect(() => {
    let active = true;
    setLoading(true);
    adminRequest(`/reports?${filterQuery(filters)}`).then(({ data }) => { if (active) { setReport(data); setError(''); } }).catch((requestError) => { if (active) setError(requestError.message); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [filters]);

  function updateFilter(key, value) { setFilters((current) => ({ ...current, [key]: value })); }
  async function exportCsv() {
    try { await downloadAdminCsv(`/reports/export?${filterQuery(filters)}`, 'holamigoss-reports.csv'); }
    catch (requestError) { setError(requestError.message); }
  }

  const maxRevenue = Math.max(1, ...(report?.trend.map((point) => point.amountPaise) || []));
  return <div className="admin-records"><div className="event-page-heading"><div><h1 className="page-title">Reports & Analytics</h1><p className="muted">Revenue and event performance</p></div><Button onClick={exportCsv}>Export CSV</Button></div>
    <div className="admin-record-filters report-filters"><select className="ui-input" aria-label="Filter event" value={filters.eventId} onChange={(e) => updateFilter('eventId', e.target.value)}><option value="">All events</option>{events.map((event) => <option key={event.id} value={event.id}>{event.title}</option>)}</select><label>From <input className="ui-input" type="date" value={filters.from} onChange={(e) => updateFilter('from', e.target.value)} /></label><label>To <input className="ui-input" type="date" value={filters.to} onChange={(e) => updateFilter('to', e.target.value)} /></label><span className="muted">Default: last 30 days</span></div>
    {error && <ErrorState title="Report unavailable" message={error} />}
    {loading ? <LoadingState message="Loading reports..." /> : report && <>
      <div className="dashboard-stats"><Card><span className="muted">Total Sales</span><strong className="dashboard-stat-value">{rupees.format(report.summary.totalRevenuePaise / 100)}</strong></Card><Card><span className="muted">Tickets Sold</span><strong className="dashboard-stat-value">{number.format(report.summary.ticketsSold)}</strong></Card><Card><span className="muted">Events</span><strong className="dashboard-stat-value">{number.format(report.summary.events)}</strong></Card><Card><span className="muted">Checked In</span><strong className="dashboard-stat-value">{number.format(report.summary.checkedIn)}</strong></Card></div>
      <Card title="Revenue Trend">{report.trend.length ? <div className="dashboard-chart-scroll"><div className="dashboard-chart" role="img" aria-label="Daily revenue trend">{report.trend.map((point) => <div className="dashboard-bar-group" key={point.date} title={`${point.date}: ${rupees.format(point.amountPaise / 100)}`}><div className="dashboard-bar" style={{ height: `${Math.max(2, point.amountPaise / maxRevenue * 100)}%` }} /><span>{point.date.slice(5)}</span></div>)}</div></div> : <p className="muted">No captured revenue in this period.</p>}</Card>
      <Card title="Event Performance"><div className="dashboard-table-scroll"><table className="dashboard-table"><thead><tr><th>Event</th><th>Sales</th><th>Tickets</th><th>Checked In</th></tr></thead><tbody>{report.events.map((event) => <tr key={event.eventId}><td>{event.eventTitle}</td><td>{rupees.format(event.revenuePaise / 100)}</td><td>{event.ticketsSold}</td><td>{event.checkedIn}</td></tr>)}</tbody></table>{!report.events.length && <p className="muted">No events found.</p>}</div></Card>
    </>}
  </div>;
}
