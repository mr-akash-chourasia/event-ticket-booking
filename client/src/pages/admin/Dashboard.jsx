import { useEffect, useState } from 'react';
import Card from '../../components/Card.jsx';
import ErrorState from '../../components/ErrorState.jsx';
import LoadingState from '../../components/LoadingState.jsx';
import { adminRequest } from '../../context/AdminAuth.jsx';

const rupees = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' });
const number = new Intl.NumberFormat('en-IN');

export default function Dashboard() {
  const [days, setDays] = useState(30);
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    adminRequest(`/dashboard?days=${days}`)
      .then((result) => { if (active) setData(result.data); })
      .catch((requestError) => { if (active) setError(requestError.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [days]);

  const stats = data && [
    ['Total Events', number.format(data.totalEvents)],
    ['Tickets Sold', number.format(data.ticketsSold)],
    ['Total Revenue', rupees.format(data.totalRevenuePaise / 100)],
    ['Checked In', number.format(data.checkedIn)],
  ];
  const maxRevenue = Math.max(1, ...(data?.revenueTrend.map((point) => point.amountPaise) || []));
  const hasRevenue = data?.revenueTrend.some((point) => point.amountPaise > 0);

  return (
    <div className="dashboard">
      <div className="dashboard-heading">
        <div><h1 className="page-title">Dashboard</h1><p className="muted">Overview of your event business</p></div>
        <label className="dashboard-range">Date range <select className="ui-input" value={days} onChange={(event) => setDays(Number(event.target.value))}><option value="7">Last 7 days</option><option value="30">Last 30 days</option><option value="90">Last 90 days</option></select></label>
      </div>
      {loading ? <LoadingState message="Loading dashboard..." /> : error ? <ErrorState title="Dashboard unavailable" message={error} /> : data && <>
        <div className="dashboard-stats">{stats.map(([label, value]) => <Card key={label}><span className="muted">{label}</span><strong className="dashboard-stat-value">{value}</strong></Card>)}</div>
        <div className="dashboard-panels">
          <Card title="Revenue Overview">
            {hasRevenue ? <div className="dashboard-chart-scroll"><div className="dashboard-chart" role="img" aria-label={`Daily revenue for the last ${days} days`}>
              {data.revenueTrend.map((point) => <div className="dashboard-bar-group" key={point.date} title={`${point.date}: ${rupees.format(point.amountPaise / 100)}`}><div className="dashboard-bar" style={{ height: `${Math.max(2, point.amountPaise / maxRevenue * 100)}%` }} /><span>{point.date.slice(5)}</span></div>)}
            </div></div> : <p className="muted">No captured revenue in this period.</p>}
          </Card>
          <Card title="Recent Bookings">
            {data.recentBookings.length ? <div className="dashboard-table-scroll"><table className="dashboard-table"><thead><tr><th>Customer</th><th>Event</th><th>Amount</th><th>Status</th></tr></thead><tbody>{data.recentBookings.map((booking) => <tr key={booking.id}><td>{booking.customerName}</td><td>{booking.eventTitle || 'Event unavailable'}</td><td>{rupees.format(booking.amountPaise / 100)}</td><td>{booking.status}</td></tr>)}</tbody></table></div> : <p className="muted">No bookings in this period.</p>}
          </Card>
        </div>
      </>}
    </div>
  );
}
