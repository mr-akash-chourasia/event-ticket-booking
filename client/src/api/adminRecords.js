import { adminRequest } from '../context/AdminAuth.jsx';

export async function getAdminEventOptions() {
  const events = [];
  let page = 1;
  let total;
  do {
    const result = await adminRequest(`/events?page=${page}&limit=50`);
    events.push(...result.data.map((event) => ({ id: event.id, title: event.title })));
    total = result.pagination.total;
    page += 1;
  } while (events.length < total);
  return events;
}

export function filterQuery(filters, page) {
  return new URLSearchParams({ ...(page ? { page: String(page), limit: '20' } : {}), ...Object.fromEntries(Object.entries(filters).filter(([, value]) => value)) });
}

export async function downloadAdminCsv(path, filename) {
  const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/admin${path}`, { credentials: 'include' });
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new Error(body?.error?.message || 'CSV export failed');
  }
  const url = URL.createObjectURL(await response.blob());
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
