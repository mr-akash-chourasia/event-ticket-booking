import { useCallback, useEffect, useRef, useState } from 'react';
import jsQR from 'jsqr';
import Button from '../../components/Button.jsx';
import Card from '../../components/Card.jsx';
import { adminRequest } from '../../context/AdminAuth.jsx';

const outcomeText = {
  valid: 'Check-in successful',
  already_used: 'Ticket already checked in',
  wrong_event: 'Ticket belongs to another event',
  invalid: 'Invalid or inactive ticket',
};

export default function Scanner() {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const frameRef = useRef(null);
  const busyRef = useRef(false);
  const [events, setEvents] = useState([]);
  const [eventId, setEventId] = useState('');
  const [manualToken, setManualToken] = useState('');
  const [scanning, setScanning] = useState(false);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const stopCamera = useCallback(() => {
    if (frameRef.current) cancelAnimationFrame(frameRef.current);
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setScanning(false);
  }, []);

  useEffect(() => {
    let active = true;
    async function loadEvents() {
      try {
        const all = [];
        let page = 1;
        let total;
        do {
          const response = await adminRequest(`/events?page=${page}&limit=50`);
          all.push(...response.data.filter((event) => event.status !== 'draft'));
          total = response.pagination.total;
          page += 1;
        } while ((page - 1) * 50 < total);
        if (active) setEvents(all);
      } catch (requestError) { if (active) setError(requestError.message); }
    }
    loadEvents();
    return () => { active = false; stopCamera(); };
  }, [stopCamera]);

  async function scanToken(token) {
    if (!eventId || busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    setError('');
    setResult(null);
    stopCamera();
    try {
      const response = await adminRequest('/check-ins', { method: 'POST', body: JSON.stringify({ eventId, qrToken: token.trim() }) });
      setResult(response.data);
      setManualToken('');
    } catch (requestError) { setError(requestError.message); }
    finally { busyRef.current = false; setBusy(false); }
  }

  async function startCamera() {
    if (!eventId) { setError('Select an event first.'); return; }
    if (!navigator.mediaDevices?.getUserMedia) { setError('Camera access requires a supported browser and HTTPS or localhost.'); return; }
    setError('');
    setResult(null);
    stopCamera();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false });
      streamRef.current = stream;
      videoRef.current.srcObject = stream;
      await videoRef.current.play();
      setScanning(true);
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d', { willReadFrequently: true });
      const scanFrame = () => {
        const video = videoRef.current;
        if (!streamRef.current || !video) return;
        if (video.readyState >= 2 && video.videoWidth > 0) {
          canvas.width = 640;
          canvas.height = Math.round(video.videoHeight * 640 / video.videoWidth);
          context.drawImage(video, 0, 0, canvas.width, canvas.height);
          const image = context.getImageData(0, 0, canvas.width, canvas.height);
          const code = jsQR(image.data, image.width, image.height);
          if (code) { scanToken(code.data); return; }
        }
        frameRef.current = requestAnimationFrame(scanFrame);
      };
      frameRef.current = requestAnimationFrame(scanFrame);
    } catch (cameraError) {
      stopCamera();
      setError(cameraError.name === 'NotAllowedError' ? 'Camera permission was denied.' : cameraError.name === 'NotFoundError' ? 'No camera was found.' : 'Camera could not be started.');
    }
  }

  return <div className="scanner-page"><h1 className="page-title">QR Scanner</h1><p className="muted">Scan an attendee ticket for check-in</p>
    <div className="scanner-layout"><Card title="Scan Ticket">
      <label className="ui-field"><span className="ui-label">Event</span><select className="ui-input" value={eventId} onChange={(event) => { stopCamera(); setResult(null); setEventId(event.target.value); }}><option value="">Select event</option>{events.map((event) => <option key={event.id} value={event.id}>{event.title}</option>)}</select></label>
      <div className="scanner-video-wrap"><video ref={videoRef} className="scanner-video" playsInline muted /><span className="scanner-frame" aria-hidden="true" />{!scanning && <span className="scanner-placeholder">Camera preview</span>}</div>
      <div className="scanner-actions"><Button type="button" onClick={startCamera} disabled={!eventId || busy || scanning}>{result ? 'Scan Next' : 'Start Camera'}</Button>{scanning && <Button type="button" variant="ghost" onClick={stopCamera}>Stop Camera</Button>}</div>
      <form className="scanner-manual" onSubmit={(event) => { event.preventDefault(); scanToken(manualToken); }}><label className="ui-label" htmlFor="manual-qr">Enter QR token manually</label><div><input className="ui-input" id="manual-qr" value={manualToken} onChange={(event) => setManualToken(event.target.value)} placeholder="Ticket QR token" /><Button type="submit" variant="secondary" disabled={!eventId || !manualToken.trim() || busy}>Check</Button></div></form>
    </Card><Card title="Check-in Result">
      {busy && <p className="muted">Verifying ticket...</p>}
      {error && <p className="ui-error-text" role="alert">{error}</p>}
      {result ? <div className={`scanner-result scanner-result--${result.outcome}`} role="status"><strong>{outcomeText[result.outcome]}</strong>{result.attendeeName && <p>{result.attendeeName}</p>}{result.eventTitle && <p>{result.eventTitle}</p>}{result.ticketCode && <p>Ticket ID: {result.ticketCode}</p>}{result.checkedInAt && <p>Checked in: {new Date(result.checkedInAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata' })} IST</p>}</div> : !busy && !error && <p className="muted">Scan a ticket to see its result.</p>}
    </Card></div>
  </div>;
}
