import { createContext, useContext, useEffect, useState } from 'react';

const AdminAuthContext = createContext(null);
const apiBase = import.meta.env.VITE_API_BASE_URL;

export async function adminRequest(path, options = {}) {
  const response = await fetch(`${apiBase}/admin${path}`, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new Error(body?.error?.message || 'Request failed');
  }
  return response.status === 204 ? null : response.json();
}

export function AdminAuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminRequest('/me').then(({ data }) => setAdmin(data)).catch(() => setAdmin(null)).finally(() => setLoading(false));
  }, []);

  async function login(email, password) {
    const { data } = await adminRequest('/login', { method: 'POST', body: JSON.stringify({ email, password }) });
    setAdmin(data);
  }

  async function logout() {
    await adminRequest('/logout', { method: 'POST' });
    setAdmin(null);
  }

  return <AdminAuthContext.Provider value={{ admin, loading, login, logout }}>{children}</AdminAuthContext.Provider>;
}

export function useAdminAuth() {
  return useContext(AdminAuthContext);
}
