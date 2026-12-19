import Card from '../../components/Card.jsx';
import LoadingState from '../../components/LoadingState.jsx';
import { useCustomerAuth } from '../../context/CustomerAuth.jsx';

export default function CheckoutChoice({ id }) {
  const { customer, loading } = useCustomerAuth();
  if (loading) return <LoadingState message="Checking your account..." />;
  if (customer) { window.location.replace(`/events/${id}/book`); return null; }
  const returnTo = encodeURIComponent(`/events/${id}/book`);
  return <div className="booking-page"><h1 className="page-title">Book Tickets</h1><Card title="Continue to checkout">
    <div className="booking-fields">
      <a className="ui-button ui-button--primary" href={`/account?returnTo=${returnTo}&mode=login`}>Login</a>
      <a className="ui-button ui-button--secondary" href={`/account?returnTo=${returnTo}&mode=signup`}>Sign up</a>
      <a className="ui-button ui-button--ghost" href={`/events/${id}/book?guest=1`}>Continue as guest</a>
    </div>
  </Card></div>;
}
