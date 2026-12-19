import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { downloadTicketPdf, getTicket } from '../../api/bookings.js';
import Button from '../../components/Button.jsx';
import Card from '../../components/Card.jsx';
import ErrorState from '../../components/ErrorState.jsx';
import LoadingState from '../../components/LoadingState.jsx';

export default function TicketDetails({ bookingId, ticketId }) {
  const accessToken = new URLSearchParams(window.location.hash.slice(1)).get('access');
  const [ticket, setTicket] = useState(null);
  const [qrImage, setQrImage] = useState('');
  const [error, setError] = useState('');
  const [downloadError, setDownloadError] = useState('');

  useEffect(() => {
<<<<<<< Updated upstream
    if (!accessToken) { setError('This ticket link is missing its booking access token.'); return; }
=======
>>>>>>> Stashed changes
    let active = true;
    getTicket(bookingId, ticketId, accessToken).then(async (data) => {
      const image = data.qrToken ? await QRCode.toDataURL(data.qrToken, { errorCorrectionLevel: 'M', margin: 2, width: 280 }) : '';
      if (active) { setTicket(data); setQrImage(image); }
    }).catch((requestError) => { if (active) setError(requestError.message); });
    return () => { active = false; };
  }, [bookingId, ticketId, accessToken]);

  if (error) return <ErrorState title="Ticket unavailable" message={error} />;
  if (!ticket) return <LoadingState message="Loading ticket..." />;

  return <div className="ticket-detail-page"><a className="nav-link" href={`/bookings/${bookingId}/tickets${window.location.hash}`}>← My Tickets</a><Card>
    <span className="brand"><span className="brand-mark" aria-hidden="true">★</span> Holamigoss</span>
    {ticket.event?.imageUrl && <img className="ticket-event-image" src={ticket.event.imageUrl} alt="" />}
    <h1 className="ticket-title">{ticket.event?.title || 'Event Ticket'}</h1>
    <p>{ticket.event ? new Date(ticket.event.startsAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata' }) : ''} IST</p>
    <p>{ticket.event?.venue}</p>
    <p><strong>{ticket.ticketType}</strong> · {ticket.attendeeName}</p>
    {qrImage ? <img className="ticket-qr" src={qrImage} alt="Unique ticket QR code" /> : <p className="ui-error-text">This ticket QR is no longer valid.</p>}
    <p className="ticket-code">Ticket ID: {ticket.ticketCode}</p>
    <p className="muted">Status: {ticket.status.replace('_', ' ')}</p>
    {ticket.qrToken && <Button onClick={() => downloadTicketPdf(bookingId, ticketId, accessToken, ticket.ticketCode).catch((requestError) => setDownloadError(requestError.message))}>Download PDF</Button>}
    {downloadError && <p className="ui-error-text">{downloadError}</p>}
  </Card></div>;
}
