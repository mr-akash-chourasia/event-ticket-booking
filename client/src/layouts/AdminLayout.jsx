const links = [
  ['Dashboard', '/admin'],
  ['Events', '/admin/events'],
  ['Create Event', '/admin/events/new'],
  ['Bookings', '/admin/bookings'],
  ['QR Scanner', '/admin/scanner'],
  ['Attendees', '/admin/attendees'],
  ['Reports', '/admin/reports'],
];

function AdminNav({ currentPage, className }) {
  return <nav className={className} aria-label="Admin navigation">{links.map(([label, href]) => <a key={href} className="nav-link" href={href} aria-current={currentPage === href ? 'page' : undefined}>{label}</a>)}</nav>;
}

<<<<<<< Updated upstream
export default function AdminLayout({ children, currentPage }) {
  return (
    <div className="admin-shell app-shell">
      <aside className="admin-sidebar"><a className="brand" href="/admin"><span className="brand-mark" aria-hidden="true">★</span> Holamigoss</a><AdminNav currentPage={currentPage} className="admin-nav" /></aside>
      <div className="admin-main">
        <header className="admin-header"><a className="brand" href="/admin"><span className="brand-mark" aria-hidden="true">★</span> Holamigoss</a><span className="muted">Admin</span></header>
        <AdminNav currentPage={currentPage} className="admin-mobile-nav" />
=======
export default function AdminLayout({ children, currentPage, onLogout }) {
  return (
    <div className="admin-shell app-shell">
      <aside className="admin-sidebar"><a className="brand" href="/admin"><span className="brand-mark" aria-hidden="true">★</span> Holamigoss</a><AdminNav currentPage={currentPage} className="admin-nav" /><button className="ui-button ui-button--secondary admin-sidebar-logout" type="button" onClick={onLogout}>Logout</button></aside>
      <div className="admin-main">
        <header className="admin-header"><a className="brand" href="/admin"><span className="brand-mark" aria-hidden="true">★</span> Holamigoss</a><span className="muted">Admin</span></header>
        <div className="admin-mobile-nav"><AdminNav currentPage={currentPage} className="admin-mobile-links" /><button className="ui-button ui-button--secondary" type="button" onClick={onLogout}>Logout</button></div>
>>>>>>> Stashed changes
        <main className="admin-content">{children}</main>
      </div>
    </div>
  );
}
