import { useState } from 'react';
import Button from '../../components/Button.jsx';
import Card from '../../components/Card.jsx';
import Input from '../../components/Input.jsx';
import { customerRequest, useCustomerAuth } from '../../context/CustomerAuth.jsx';

export default function CustomerAccount() {
  const params = new URLSearchParams(window.location.search);
  const requested = params.get('returnTo');
  const returnTo = requested?.startsWith('/') && !requested.startsWith('//') ? requested : '/bookings';
  const { login, signup } = useCustomerAuth();
  const [step, setStep] = useState(params.get('mode') === 'signup' ? 'signup' : params.get('mode') === 'login' ? 'login' : 'email');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(event) {
    event.preventDefault(); setBusy(true); setError('');
    try {
      if (step === 'email') {
        const { data } = await customerRequest('/lookup', { method: 'POST', body: JSON.stringify({ email }) });
        setStep(data.exists ? 'login' : 'signup');
      } else {
        if (step === 'signup') await signup(name, email, password);
        else await login(email, password);
        window.location.assign(returnTo);
      }
    } catch (requestError) { setError(requestError.message); }
    finally { setBusy(false); }
  }

  return <div className="booking-page customer-account"><h1 className="page-title">{step === 'signup' ? 'Sign up' : step === 'login' ? 'Login' : 'Your account'}</h1><Card>
    <form className="booking-fields" onSubmit={submit}>
      {step === 'signup' && <Input label="Full Name" required autoComplete="name" maxLength={100} value={name} onChange={(event) => setName(event.target.value)} />}
      <Input label="Email" type="email" required autoComplete="email" maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} />
      {step !== 'email' && <Input label="Password" type="password" required minLength={step === 'signup' ? 8 : undefined} maxLength={128} autoComplete={step === 'signup' ? 'new-password' : 'current-password'} value={password} onChange={(event) => setPassword(event.target.value)} />}
      <Button type="submit" disabled={busy}>{busy ? 'Please wait...' : step === 'email' ? 'Continue' : step === 'signup' ? 'Create account' : 'Login'}</Button>
      {error && <p className="ui-error-text" role="alert">{error}</p>}
    </form>
  </Card></div>;
}
