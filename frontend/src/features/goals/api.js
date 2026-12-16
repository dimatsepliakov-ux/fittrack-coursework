import { api } from '../../shared/apiClient.js';

export const getGoals = () => api('/api/goals');
export const saveGoals = (goals) => api('/api/goals', { method: 'PUT', body: JSON.stringify(goals) });
