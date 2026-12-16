export async function api(path, options = {}) {
  const token = localStorage.getItem('fittrack_token');
  const response = await fetch(path, { ...options, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...options.headers } });
  if (!response.ok) {
    let message = `Ошибка запроса (${response.status})`;
    try { message = (await response.json()).error || message; } catch { /* keep status message */ }
    throw new Error(message);
  }
  return response.status === 204 ? null : response.json();
}

