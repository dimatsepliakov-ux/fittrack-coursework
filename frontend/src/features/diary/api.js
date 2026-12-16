import { api } from '../../shared/apiClient.js';

export const getEntries = (date) => api(`/api/entries?date=${date}`);
export const getSummary = (date) => api(`/api/summary?date=${date}`);
export const createEntry = (entry) => api('/api/entries', { method: 'POST', body: JSON.stringify(entry) });
export const updateEntry = (id, entry) => api(`/api/entries/${id}`, { method: 'PUT', body: JSON.stringify(entry) });
export const deleteEntry = (id) => api(`/api/entries/${id}`, { method: 'DELETE' });
export const copyEntries = (fromDate, toDate) => api('/api/entries/copy', { method: 'POST', body: JSON.stringify({ fromDate, toDate }) });
export const getHealth = () => api('/health');
