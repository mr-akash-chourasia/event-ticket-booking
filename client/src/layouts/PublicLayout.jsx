<<<<<<< Updated upstream
export default function PublicLayout({ children, currentPage }) {
=======
import { useCustomerAuth } from '../context/CustomerAuth.jsx';

export default function PublicLayout({ children, currentPage }) {
  const { customer, logout } = useCustomerAuth();
>>>>>>> Stashed changes
  return (
    <div className="app-shell">
      <header className="public-header">
        <a className="brand" href="/" aria-label="Holamigoss home"><span className="brand-mark" aria-hidden="true">★</span> Holamigoss</a>
        <nav className="public-nav" aria-label="Main navigation">
          <a className="nav-link" href="/" aria-current={currentPage === 'events' ? 'page' : undefined}>Events</a>
          <a className="nav-link" href="/bookings" aria-current={currentPage === 'bookings' ? 'page' : undefined}>My Bookings</a>
<<<<<<< Updated upstream
=======
          {customer ? <button className="nav-link" type="button" onClick={async () => { await logout(); window.location.assign('/'); }}>Logout</button> : <a className="nav-link" href="/account">Login / Sign up</a>}
>>>>>>> Stashed changes
        </nav>
      </header>
      <main className="page-content">{children}</main>
    </div>
  );
}
