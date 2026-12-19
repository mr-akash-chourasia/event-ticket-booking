import { useEffect, useState } from 'react';
import Button from '../../components/Button.jsx';
import Card from '../../components/Card.jsx';
import ErrorState from '../../components/ErrorState.jsx';
import Input from '../../components/Input.jsx';
import LoadingState from '../../components/LoadingState.jsx';
import { adminRequest } from '../../context/AdminAuth.jsx';

const emptyEvent = { title: '', description: '', venue: '', startsAt: '', endsAt: '', salesStartAt: '', salesEndAt: '' };
const localDateTime = (value) => {
  const date = new Date(value);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};

export default function EventForm({ eventId }) {
  const [savedId, setSavedId] = useState(eventId);
  const [event, setEvent] = useState(emptyEvent);
  const [ticketTypes, setTicketTypes] = useState([{ name: '', price: '', capacity: '' }]);
  const [imageUrl, setImageUrl] = useState('');
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(Boolean(eventId));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    if (!eventId) return;
    adminRequest(`/events/${eventId}`).then(({ data }) => {
      setEvent(Object.fromEntries(Object.keys(emptyEvent).map((key) => [key, key.endsWith('At') ? localDateTime(data[key]) : data[key]])));
      setTicketTypes(data.ticketTypes.map((type) => ({ id: type.id, name: type.name, price: String(type.pricePaise / 100), capacity: String(type.capacity) })));
      setImageUrl(data.imageUrl || '');
    }).catch((requestError) => setError(requestError.message)).finally(() => setLoading(false));
  }, [eventId]);

  function updateType(index, key, value) {
    setTicketTypes((current) => current.map((type, position) => position === index ? { ...type, [key]: value } : type));
  }

  async function handleSubmit(submitEvent) {
    submitEvent.preventDefault();
    setError('');
    setNotice('');
    setSaving(true);
    try {
      const body = {
        ...event,
        startsAt: new Date(event.startsAt).toISOString(),
        endsAt: new Date(event.endsAt).toISOString(),
        salesStartAt: new Date(event.salesStartAt).toISOString(),
        salesEndAt: new Date(event.salesEndAt).toISOString(),
        ticketTypes: ticketTypes.map((type) => ({ ...(type.id ? { id: type.id } : {}), name: type.name.trim(), pricePaise: Math.round(Number(type.price) * 100), capacity: Number(type.capacity) })),
      };
      const { data } = await adminRequest(savedId ? `/events/${savedId}` : '/events', { method: savedId ? 'PATCH' : 'POST', body: JSON.stringify(body) });
      setSavedId(data.id);
      setTicketTypes(data.ticketTypes.map((type) => ({ id: type.id, name: type.name, price: String(type.pricePaise / 100), capacity: String(type.capacity) })));
      if (image) {
        const form = new FormData();
        form.append('image', image);
        const uploadResponse = await fetch(`${import.meta.env.VITE_API_BASE_URL}/admin/events/${data.id}/image`, { method: 'POST', credentials: 'include', body: form });
        const uploadBody = await uploadResponse.json();
        if (!uploadResponse.ok) throw new Error(`Event saved, but banner upload failed: ${uploadBody.error?.message || 'Upload failed'}`);
        setImageUrl(uploadBody.data.imageUrl);
        setImage(null);
      }
      setNotice(data.status === 'draft' ? 'Event saved as a draft. Publish it from Manage Events when ready.' : 'Event saved.');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <LoadingState message="Loading event..." />;
  if (error && eventId && !event.title) return <ErrorState title="Event unavailable" message={error} />;

  return (
    <div className="event-page">
      <div className="event-page-heading"><div><h1 className="page-title">{eventId ? 'Edit Event' : 'Create New Event'}</h1><p className="muted">Set up event details and ticket types</p></div><a className="nav-link" href="/admin/events">Manage Events</a></div>
      <form className="event-form" onSubmit={handleSubmit}>
        <Card title="Event Details">
          <div className="event-fields">
            <Input label="Event Title" required maxLength={150} value={event.title} onChange={(e) => setEvent({ ...event, title: e.target.value })} />
            <div className="ui-field"><label className="ui-label" htmlFor="event-description">Description</label><textarea className="ui-input event-description" id="event-description" required maxLength={5000} value={event.description} onChange={(e) => setEvent({ ...event, description: e.target.value })} /></div>
            <Input label="Venue / Location" required maxLength={300} value={event.venue} onChange={(e) => setEvent({ ...event, venue: e.target.value })} />
            {['startsAt', 'endsAt', 'salesStartAt', 'salesEndAt'].map((key) => <Input key={key} label={{ startsAt: 'Event Starts', endsAt: 'Event Ends', salesStartAt: 'Sales Start', salesEndAt: 'Sales End' }[key]} type="datetime-local" required value={event[key]} onChange={(e) => setEvent({ ...event, [key]: e.target.value })} />)}
          </div>
        </Card>
        <Card title="Banner Image">
          {imageUrl && <img className="event-banner-preview" src={imageUrl} alt="Current event banner" />}
          <Input label="Upload JPG, PNG, or WebP (up to 5 MB)" type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setImage(e.target.files?.[0] || null)} />
        </Card>
        <Card title="Ticket Types">
          {ticketTypes.map((type, index) => <div className="ticket-type-row" key={type.id || index}>
            <Input label="Name" required maxLength={80} value={type.name} onChange={(e) => updateType(index, 'name', e.target.value)} />
            <Input label="Price (₹)" type="number" min="0" step="0.01" required value={type.price} onChange={(e) => updateType(index, 'price', e.target.value)} />
            <Input label="Capacity" type="number" min="0" step="1" required value={type.capacity} onChange={(e) => updateType(index, 'capacity', e.target.value)} />
            {ticketTypes.length > 1 && <Button type="button" variant="ghost" onClick={() => setTicketTypes(ticketTypes.filter((_, position) => position !== index))}>Remove</Button>}
          </div>)}
          {ticketTypes.length < 20 && <Button type="button" variant="secondary" onClick={() => setTicketTypes([...ticketTypes, { name: '', price: '', capacity: '' }])}>+ Add Ticket Type</Button>}
        </Card>
        {error && <p className="ui-error-text" role="alert">{error}</p>}
        {notice && <p className="event-notice" role="status">{notice}</p>}
        <Button type="submit" disabled={saving}>{saving ? 'Saving...' : savedId ? 'Save Changes' : 'Create Event'}</Button>
      </form>
    </div>
  );
}
