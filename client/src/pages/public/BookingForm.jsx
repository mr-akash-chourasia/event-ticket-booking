import { useEffect, useState } from 'react';
import { getEvent } from '../../api/events.js';
import Button from '../../components/Button.jsx';
import Card from '../../components/Card.jsx';
import ErrorState from '../../components/ErrorState.jsx';
import Input from '../../components/Input.jsx';
import LoadingState from '../../components/LoadingState.jsx';
import { validateBookingDetails } from '../../utils/bookingValidation.js';

const rupees = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' });

export default function BookingForm({ id }) {
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [details, setDetails] = useState({ fullName: '', mobile: '', address: '' });
  const [quantities, setQuantities] = useState({});
  const [errors, setErrors] = useState({});
  const [reviewed, setReviewed] = useState(false);

  useEffect(() => {
    let active = true;
    getEvent(id).then(({ data }) => { if (active) setEvent(data); }).catch((error) => { if (active) setLoadError(error.message); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);

  if (loading) return <LoadingState message="Loading booking details..." />;
  if (loadError) return <ErrorState title="Event unavailable" message={loadError} action={<a className="ui-button ui-button--secondary" href="/">Browse Events</a>} />;

  const now = Date.now();
  const salesOpen = now >= new Date(event.salesStartAt).getTime() && now < new Date(event.salesEndAt).getTime() && now < new Date(event.startsAt).getTime();
  const selected = event.ticketTypes.filter((type) => (quantities[type.id] || 0) > 0);
  const totalPaise = selected.reduce((total, type) => total + type.pricePaise * quantities[type.id], 0);
  const ticketCount = selected.reduce((total, type) => total + quantities[type.id], 0);

  function updateQuantity(type, change) {
    setQuantities((current) => ({ ...current, [type.id]: Math.max(0, Math.min(type.available, (current[type.id] || 0) + change)) }));
    setErrors((current) => ({ ...current, tickets: undefined }));
    setReviewed(false);
  }

  function updateDetail(key, value) {
    setDetails((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
    setReviewed(false);
  }

  function handleSubmit(submitEvent) {
    submitEvent.preventDefault();
    const nextErrors = validateBookingDetails(details, quantities, event.ticketTypes);
    setErrors(nextErrors);
    setReviewed(Object.keys(nextErrors).length === 0);
  }

  return (
    <div className="booking-page">
      <a className="nav-link" href={`/events/${event.id}`}>← Back to event</a>
      <div className="booking-heading"><h1 className="page-title">Book Tickets</h1><p className="muted">{event.title} · {new Date(event.startsAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata' })} IST</p></div>
      <form className="booking-layout" onSubmit={handleSubmit} noValidate>
        <div className="booking-main">
          <Card title="Your Details"><div className="booking-fields">
            <Input label="Full Name" autoComplete="name" required maxLength={100} value={details.fullName} error={errors.fullName} onChange={(e) => updateDetail('fullName', e.target.value)} />
            <Input label="Mobile Number" type="tel" autoComplete="tel-national" inputMode="numeric" pattern="[6-9][0-9]{9}" required maxLength={10} value={details.mobile} error={errors.mobile} onChange={(e) => updateDetail('mobile', e.target.value)} />
            <div className="ui-field"><label className="ui-label" htmlFor="booking-address">Address</label><textarea className="ui-input booking-address" id="booking-address" autoComplete="street-address" required maxLength={300} value={details.address} aria-invalid={Boolean(errors.address)} aria-describedby={errors.address ? 'booking-address-error' : undefined} onChange={(e) => updateDetail('address', e.target.value)} />{errors.address && <span className="ui-error-text" id="booking-address-error">{errors.address}</span>}</div>
          </div></Card>
          <Card title="Select Tickets">
            {!salesOpen && <p className="ui-error-text">{now < new Date(event.salesStartAt).getTime() ? 'Ticket sales have not started.' : 'Ticket sales are closed.'}</p>}
            {event.ticketTypes.map((type) => <div className="booking-ticket-row" key={type.id}><div><strong>{type.name}</strong><span className="muted">{rupees.format(type.pricePaise / 100)} · {type.available > 0 ? `${type.available} available` : 'Sold out'}</span></div><div className="booking-quantity"><button type="button" aria-label={`Remove one ${type.name} ticket`} disabled={!salesOpen || !quantities[type.id]} onClick={() => updateQuantity(type, -1)}>−</button><output aria-label={`${type.name} quantity`}>{quantities[type.id] || 0}</output><button type="button" aria-label={`Add one ${type.name} ticket`} disabled={!salesOpen || (quantities[type.id] || 0) >= type.available} onClick={() => updateQuantity(type, 1)}>+</button></div></div>)}
            {errors.tickets && <p className="ui-error-text" role="alert">{errors.tickets}</p>}
          </Card>
        </div>
        <Card title="Order Summary" className="booking-summary">
          <strong>{event.title}</strong>
          {selected.length ? selected.map((type) => <div className="booking-summary-line" key={type.id}><span>{type.name} × {quantities[type.id]}</span><span>{rupees.format(type.pricePaise * quantities[type.id] / 100)}</span></div>) : <p className="muted">Select tickets to see your total.</p>}
          <div className="booking-summary-total"><span>Total · {ticketCount} ticket{ticketCount === 1 ? '' : 's'}</span><strong>{rupees.format(totalPaise / 100)}</strong></div>
          <Button type="submit" fullWidth disabled={!salesOpen || ticketCount === 0}>Review Details</Button>
          {reviewed && <p className="event-notice" role="status">Your details are ready. No booking has been placed yet.</p>}
        </Card>
      </form>
    </div>
  );
}
