import PublicLayout from './layouts/PublicLayout.jsx';

export default function App() {
  return (
    <PublicLayout currentPage="events">
      <h1 className="page-title">Holamigoss</h1>
      <p className="muted">Discover events worth remembering.</p>
    </PublicLayout>
  );
}
