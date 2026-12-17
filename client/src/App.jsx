import PublicLayout from './layouts/PublicLayout.jsx';
import AdminLayout from './layouts/AdminLayout.jsx';
import LoadingState from './components/LoadingState.jsx';
import Button from './components/Button.jsx';
import { AdminAuthProvider, useAdminAuth } from './context/AdminAuth.jsx';
import AdminLogin from './pages/admin/AdminLogin.jsx';
import Dashboard from './pages/admin/Dashboard.jsx';

function AdminArea() {
  const { admin, loading, logout } = useAdminAuth();
  if (loading) return <div className="app-shell"><LoadingState message="Checking admin session..." /></div>;
  if (!admin) return <AdminLogin />;

  return (
    <AdminLayout currentPage={window.location.pathname}>
      {window.location.pathname === '/admin' ? <Dashboard /> : <h1 className="page-title">Admin</h1>}
      <Button variant="secondary" onClick={async () => { await logout(); window.location.assign('/admin/login'); }}>Logout</Button>
    </AdminLayout>
  );
}

export default function App() {
  if (window.location.pathname.startsWith('/admin')) {
    return <AdminAuthProvider><AdminArea /></AdminAuthProvider>;
  }

  return (
    <PublicLayout currentPage="events">
      <h1 className="page-title">Holamigoss</h1>
      <p className="muted">Discover events worth remembering.</p>
    </PublicLayout>
  );
}
