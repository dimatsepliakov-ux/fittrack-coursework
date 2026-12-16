import { api } from '../../shared/apiClient.js';

export const getRecipes = () => api('/api/recipes');
export const saveRecipe = (id, recipe) => api(id ? `/api/recipes/${id}` : '/api/recipes', { method: id ? 'PUT' : 'POST', body: JSON.stringify(recipe) });
export const applyRecipe = (id, mealType, eatenAt) => api(`/api/recipes/${id}/apply`, { method: 'POST', body: JSON.stringify({ mealType, eatenAt }) });
export const deleteRecipe = (id) => api(`/api/recipes/${id}`, { method: 'DELETE' });
