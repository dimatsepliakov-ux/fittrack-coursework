import { api } from '../../shared/apiClient.js';

export const getHistory = (from, to) => api(`/api/history?from=${from}&to=${to}`);
export const getCalendar = (year, month) => api(`/api/calendar?year=${year}&month=${month}`);
export const getStreak = () => api('/api/streak');
