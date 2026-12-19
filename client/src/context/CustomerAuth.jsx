import { createContext, useContext, useEffect, useState } from 'react';

const CustomerAuthContext = createContext(null);
const apiBase = import.meta.env.VITE_API_BASE_URL;

export async function customerRequest(path, options = {}) {
  const response = await fetch(`${apiBase}/customers${path}`, { credentials: 'include', headers: { 'Content-Type': 'application/json' }, ...options });
  const result = response.status === 204 ? null : await response.json();
  if (!response.ok) throw new Error(result?.error?.message || 'Request failed');
  return result;
}

export function CustomerAuthProvider({ children }) {
  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => { customerRequest('/me').then(({ data }) => setCustomer(data)).catch(() => setCustomer(null)).finally(() => setLoading(false)); }, []);
  async function login(email, password) {
    const { data } = await customerRequest('/login', { method: 'POST', body: JSON.stringify({ email, password }) });
    setCustomer(data);
  }
  async function signup(name, email, password) {
    const { data } = await customerRequest('/signup', { method: 'POST', body: JSON.stringify({ name, email, password }) });
    setCustomer(data);
  }
  async function logout() {
    await customerRequest('/logout', { method: 'POST' });
    setCustomer(null);
  }
  return <CustomerAuthContext.Provider value={{ customer, loading, login, signup, logout }}>{children}</CustomerAuthContext.Provider>;
}

export function useCustomerAuth() { return useContext(CustomerAuthContext); }
