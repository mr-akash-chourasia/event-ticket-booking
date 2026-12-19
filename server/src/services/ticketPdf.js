import QRCode from 'qrcode';

const escapeText = (value) => String(value || '').replace(/[^\x20-\x7e]/g, '?').replace(/[\\()]/g, '\\$&');

export function createTicketPdf(ticket) {
  const commands = [];
  const rect = (x, y, width, height, color) => commands.push(`${color} rg ${x} ${842 - y - height} ${width} ${height} re f`);
  const text = (value, x, y, size = 12, color = '0.12 0.12 0.12') => {
    commands.push(`${color} rg BT /F1 ${size} Tf ${x} ${842 - y - size} Td (${escapeText(value)}) Tj ET`);
  };

  rect(0, 0, 595, 842, '1 1 1');
  rect(0, 0, 595, 130, '0.07 0.07 0.07');
  rect(0, 130, 595, 5, '0.86 0.65 0.21');
  text('HOLAMIGOSS', 42, 34, 27, '0.94 0.75 0.34');
  text('EVENT TICKET', 43, 78, 14, '1 1 1');
  text(ticket.event?.title || 'Event Ticket', 42, 163, 20);
  text(`Date: ${ticket.event?.startsAt ? new Date(ticket.event.startsAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata' }) + ' IST' : 'TBA'}`, 42, 210);
  text(`Venue: ${ticket.event?.venue || 'TBA'}`, 42, 238);
  text(`Attendee: ${ticket.attendeeName}`, 42, 280);
  text(`Ticket type: ${ticket.ticketType}`, 42, 308);
  text(`Ticket ID: ${ticket.ticketCode}`, 42, 336);
  text(`Status: ${ticket.status.replace('_', ' ')}`, 42, 364);

  const qr = QRCode.create(ticket.qrToken, { errorCorrectionLevel: 'M' }).modules;
  const cell = 4;
  const offset = (595 - qr.size * cell) / 2;
  rect(offset - 14, 425, qr.size * cell + 28, qr.size * cell + 28, '1 1 1');
  for (let row = 0; row < qr.size; row += 1) {
    for (let col = 0; col < qr.size; col += 1) {
      if (qr.get(row, col)) rect(offset + col * cell, 439 + row * cell, cell, cell, '0 0 0');
    }
  }
<<<<<<< Updated upstream
=======
  text(`Entry token: ${ticket.qrToken}`, 80, 705, 9);
>>>>>>> Stashed changes
  text('Show this QR code at the venue for entry.', 155, 730, 11);
  rect(0, 802, 595, 40, '0.07 0.07 0.07');
  text('Holamigoss', 42, 812, 12, '0.94 0.75 0.34');

  const content = commands.join('\n') + '\n';
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    `<< /Length ${Buffer.byteLength(content)} >>\nstream\n${content}endstream`,
  ];
  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  for (const [index, object] of objects.entries()) {
    offsets.push(Buffer.byteLength(pdf));
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
  }
  const xref = Buffer.byteLength(pdf);
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (const offset of offsets.slice(1)) pdf += `${String(offset).padStart(10, '0')} 00000 n \n`;
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return Buffer.from(pdf);
}
