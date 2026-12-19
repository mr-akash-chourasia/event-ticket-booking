import { useEffect, useState } from 'react';
import { getBooking } from '../../api/bookings.js';
import { createPaymentOrder, reconcilePayment } from '../../api/payments.js';
import Button from '../../components/Button.jsx';
import Card from '../../components/Card.jsx';
import ErrorState from '../../components/ErrorState.jsx';
import LoadingState from '../../components/LoadingState.jsx';

const rupees = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' });
let checkoutScript;

function loadCheckout() {
  if (window.Razorpay) return Promise.resolve();
  if (!checkoutScript) checkoutScript = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = resolve;
    script.onerror = () => { checkoutScript = null; reject(new Error('Payment checkout could not be loaded.')); };
    document.body.appendChild(script);
  });
  return checkoutScript;
}

export default function Payment({ id }) {
  const accessToken = new URLSearchParams(window.location.hash.slice(1)).get('access');
<<<<<<< Updated upstream
  const bookingUrl = `/bookings/${id}#access=${encodeURIComponent(accessToken || '')}`;
=======
  const bookingUrl = `/bookings/${id}${accessToken ? `#access=${encodeURIComponent(accessToken)}` : ''}`;
>>>>>>> Stashed changes
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
<<<<<<< Updated upstream
    if (!accessToken) { setError('This payment link is missing its booking access token.'); setLoading(false); return; }
=======
>>>>>>> Stashed changes
    let active = true;
    getBooking(id, accessToken).then((data) => { if (active) setBooking(data); }).catch((requestError) => { if (active) setError(requestError.message); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id, accessToken]);

  async function startPayment() {
    setBusy(true);
    setError('');
    try {
      const order = await createPaymentOrder(id, accessToken);
      await loadCheckout();
      const checkout = new window.Razorpay({
        key: order.keyId,
        amount: order.amountPaise,
        currency: order.currency,
        order_id: order.orderId,
        name: 'Holamigoss',
        description: `Booking ${id}`,
        prefill: { name: booking.customerName, contact: booking.mobile },
        handler: async ({ razorpay_order_id: orderId, razorpay_payment_id: paymentId, razorpay_signature: signature }) => {
          try {
            await reconcilePayment(id, accessToken, { orderId, paymentId, signature });
            window.location.assign(bookingUrl);
          } catch (verificationError) {
            setError(`${verificationError.message} Check your booking status before paying again.`);
            setBusy(false);
          }
        },
        modal: { ondismiss: () => { setBusy(false); setError('Checkout was closed. Check booking status before trying again.'); } },
      });
      checkout.on('payment.failed', () => { setBusy(false); setError('Payment failed. You can retry before the reservation expires.'); });
      checkout.open();
    } catch (requestError) {
      setError(requestError.message);
      setBusy(false);
    }
  }

  if (loading) return <LoadingState message="Loading payment..." />;
  if (!booking) return <ErrorState title="Payment unavailable" message={error} />;

  const payable = ['reserved', 'payment_pending'].includes(booking.status) && new Date(booking.expiresAt) > new Date();
  return <div className="payment-page"><a className="nav-link" href={bookingUrl}>← Booking Status</a><h1 className="page-title">Payment</h1><Card title="Order Summary">
    <p>Booking ID: {booking.id}</p>
    <p>Tickets: {booking.items.reduce((total, item) => total + item.quantity, 0)}</p>
    <div className="booking-summary-total"><span>Total Amount</span><strong>{rupees.format(booking.amountPaise / 100)}</strong></div>
    {payable ? <Button fullWidth disabled={busy} onClick={startPayment}>{busy ? 'Opening checkout...' : 'Pay with UPI / Razorpay'}</Button> : <p className="muted">This booking is no longer payable. Check its current status.</p>}
    {error && <p className="ui-error-text" role="alert">{error}</p>}
  </Card></div>;
}
