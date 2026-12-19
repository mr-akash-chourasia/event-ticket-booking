import { useState } from 'react';
import Button from '../../components/Button.jsx';
import Card from '../../components/Card.jsx';
import Input from '../../components/Input.jsx';
import { useAdminAuth } from '../../context/AdminAuth.jsx';

export default function AdminLogin() {
  const { login } = useAdminAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email, password);
      window.location.assign('/admin');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="admin-login app-shell">
      <a className="brand" href="/" aria-label="Holamigoss home"><span className="brand-mark" aria-hidden="true">★</span> Holamigoss</a>
      <Card title="Admin Login" className="admin-login-card">
        <p className="muted">Welcome back. Sign in to manage events.</p>
        <form className="admin-login-form" onSubmit={handleSubmit}>
          <Input label="Email" type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} />
          <Input label="Password" type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} />
          {error && <p className="ui-error-text" role="alert">{error}</p>}
          <Button type="submit" fullWidth disabled={submitting}>{submitting ? 'Signing in...' : 'Login'}</Button>
        </form>
      </Card>
    </main>
  );
}
