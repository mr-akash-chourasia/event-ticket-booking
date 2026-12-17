const apiBase = import.meta.env.VITE_API_BASE_URL;

async function get(path) {
  const response = await fetch(`${apiBase}/events${path}`);
  const body = await response.json();
  if (!response.ok) throw new Error(body.error?.message || 'Unable to load events');
  return body;
}

export function getEvents({ page = 1, search = '', date = '' } = {}) {
  const query = new URLSearchParams({ page: String(page), limit: '12', ...(search ? { search } : {}), ...(date ? { date } : {}) });
  return get(`?${query}`);
}

export function getEvent(id) {
  return get(`/${encodeURIComponent(id)}`);
}
