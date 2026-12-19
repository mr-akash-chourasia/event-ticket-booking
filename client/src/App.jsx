import PublicLayout from './layouts/PublicLayout.jsx';
import AdminLayout from './layouts/AdminLayout.jsx';
import LoadingState from './components/LoadingState.jsx';
<<<<<<< Updated upstream
import Button from './components/Button.jsx';
=======
>>>>>>> Stashed changes
import { AdminAuthProvider, useAdminAuth } from './context/AdminAuth.jsx';
import AdminLogin from './pages/admin/AdminLogin.jsx';
import Dashboard from './pages/admin/Dashboard.jsx';
import EventForm from './pages/admin/EventForm.jsx';
import ManageEvents from './pages/admin/ManageEvents.jsx';
import Events from './pages/public/Events.jsx';
import EventDetails from './pages/public/EventDetails.jsx';
import BookingForm from './pages/public/BookingForm.jsx';
import BookingStatus from './pages/public/BookingStatus.jsx';
import Payment from './pages/public/Payment.jsx';
import Tickets from './pages/public/Tickets.jsx';
import TicketDetails from './pages/public/TicketDetails.jsx';
import Scanner from './pages/admin/Scanner.jsx';
import Bookings from './pages/admin/Bookings.jsx';
import Attendees from './pages/admin/Attendees.jsx';
import Reports from './pages/admin/Reports.jsx';
<<<<<<< Updated upstream
=======
import { CustomerAuthProvider } from './context/CustomerAuth.jsx';
import CheckoutChoice from './pages/public/CheckoutChoice.jsx';
import CustomerAccount from './pages/public/CustomerAccount.jsx';
import MyBookings from './pages/public/MyBookings.jsx';
>>>>>>> Stashed changes

function AdminArea() {
  const { admin, loading, logout } = useAdminAuth();
  if (loading) return <div className="app-shell"><LoadingState message="Checking admin session..." /></div>;
  if (!admin) return <AdminLogin />;

  const path = window.location.pathname;
  const eventId = path.match(/^\/admin\/events\/([a-f0-9]{24})$/i)?.[1];
  const page = path === '/admin' ? <Dashboard /> : path === '/admin/events' ? <ManageEvents /> : path === '/admin/events/new' ? <EventForm /> : path === '/admin/scanner' ? <Scanner /> : path === '/admin/bookings' ? <Bookings /> : path === '/admin/attendees' ? <Attendees /> : path === '/admin/reports' ? <Reports /> : eventId ? <EventForm eventId={eventId} /> : <h1 className="page-title">Admin</h1>;

  return (
<<<<<<< Updated upstream
    <AdminLayout currentPage={window.location.pathname}>
      {page}
      <Button variant="secondary" onClick={async () => { await logout(); window.location.assign('/admin/login'); }}>Logout</Button>
=======
    <AdminLayout currentPage={window.location.pathname} onLogout={async () => { await logout(); window.location.assign('/admin/login'); }}>
      {page}
>>>>>>> Stashed changes
    </AdminLayout>
  );
}

<<<<<<< Updated upstream
export default function App() {
  if (window.location.pathname.startsWith('/admin')) {
    return <AdminAuthProvider><AdminArea /></AdminAuthProvider>;
  }

  const path = window.location.pathname;
  const bookingEventId = path.match(/^\/events\/([a-f0-9]{24})\/book$/i)?.[1];
=======
function PublicArea() {
  const path = window.location.pathname;
  const bookingEventId = path.match(/^\/events\/([a-f0-9]{24})\/book$/i)?.[1];
  const checkoutEventId = path.match(/^\/events\/([a-f0-9]{24})\/checkout$/i)?.[1];
>>>>>>> Stashed changes
  const bookingId = path.match(/^\/bookings\/([a-f0-9]{24})$/i)?.[1];
  const paymentBookingId = path.match(/^\/bookings\/([a-f0-9]{24})\/pay$/i)?.[1];
  const ticketListBookingId = path.match(/^\/bookings\/([a-f0-9]{24})\/tickets$/i)?.[1];
  const ticketDetail = path.match(/^\/bookings\/([a-f0-9]{24})\/tickets\/([a-f0-9]{24})$/i);
  const eventId = path.match(/^\/events\/([a-f0-9]{24})$/i)?.[1];
  return (
<<<<<<< Updated upstream
    <PublicLayout currentPage="events">
      {ticketDetail ? <TicketDetails bookingId={ticketDetail[1]} ticketId={ticketDetail[2]} /> : ticketListBookingId ? <Tickets bookingId={ticketListBookingId} /> : paymentBookingId ? <Payment id={paymentBookingId} /> : bookingId ? <BookingStatus id={bookingId} /> : bookingEventId ? <BookingForm id={bookingEventId} /> : eventId ? <EventDetails id={eventId} /> : <Events />}
    </PublicLayout>
  );
}
=======
    <PublicLayout currentPage={path === '/bookings' ? 'bookings' : 'events'}>
      {path === '/account' ? <CustomerAccount /> : path === '/bookings' ? <MyBookings /> : ticketDetail ? <TicketDetails bookingId={ticketDetail[1]} ticketId={ticketDetail[2]} /> : ticketListBookingId ? <Tickets bookingId={ticketListBookingId} /> : paymentBookingId ? <Payment id={paymentBookingId} /> : bookingId ? <BookingStatus id={bookingId} /> : checkoutEventId ? <CheckoutChoice id={checkoutEventId} /> : bookingEventId ? <BookingForm id={bookingEventId} /> : eventId ? <EventDetails id={eventId} /> : <Events />}
    </PublicLayout>
  );
}

export default function App() {
  if (window.location.pathname.startsWith('/admin')) return <AdminAuthProvider><AdminArea /></AdminAuthProvider>;
  return <CustomerAuthProvider><PublicArea /></CustomerAuthProvider>;
}
>>>>>>> Stashed changes
