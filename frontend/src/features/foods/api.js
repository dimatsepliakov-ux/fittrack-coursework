import { api } from '../../shared/apiClient.js';

export const getFoods = () => api('/api/foods');
export const createFood = (food) => api('/api/foods', { method: 'POST', body: JSON.stringify(food) });
export const updateFood = (id, food) => api(`/api/foods/${id}`, { method: 'PUT', body: JSON.stringify(food) });
export const deleteFood = (id) => api(`/api/foods/${id}`, { method: 'DELETE' });
export const setFoodFavorite = (id, isFavorite) => api(`/api/foods/${id}/favorite`, { method: 'PATCH', body: JSON.stringify({ isFavorite }) });
