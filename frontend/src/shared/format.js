import { FOOD_LIMITS } from './constants.js';

export function macroValue(value, key) {
  const entered = value.replace(',', '.');
  if (entered === '') return '';
  if (/^\d{0,4}(\.\d{0,2})?$/.test(entered) && Number(entered) <= FOOD_LIMITS[key]) return entered;
  return null;
}

export function macroInputValue(value, key, current) {
  const entered = value.replace(',', '.');
  const validValue = macroValue(entered, key);
  if (validValue !== null) return validValue;
  if (/^-?\d{0,4}(\.\d{0,2})?$/.test(entered)) return entered;
  return current;
}

export function portionTotals(food, quantity) {
  const ratio = Number(quantity) / 100;
  const round2 = (value) => Math.round(Number((Number(value) * 100).toFixed(8))) / 100;
  return {
    calories: round2(Number(food.calories) * ratio),
    protein: round2(Number(food.protein) * ratio),
    fat: round2(Number(food.fat) * ratio),
    carbs: round2(Number(food.carbs) * ratio),
  };
}

export function quantityValue(value) {
  const entered = value.replace(/\D/g, '').slice(0, 6);
  return Number(entered) <= 100000 ? entered : '100000';
}

export function monthDays(month) {
  const first = new Date(month.getFullYear(), month.getMonth(), 1);
  const offset = (first.getDay() + 6) % 7;
  return Array.from({ length: 42 }, (_, index) => new Date(month.getFullYear(), month.getMonth(), index - offset + 1));
}

export const shortDate = (date) => new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'short' }).format(new Date(`${date}T12:00:00`));
export const fmt = (n) => Math.round(Number(n) || 0).toLocaleString('ru-RU');
export const pluralDays = (count) => count % 10 === 1 && count % 100 !== 11 ? 'день' : count % 10 >= 2 && count % 10 <= 4 && (count % 100 < 12 || count % 100 > 14) ? 'дня' : 'дней';
export const dateStr = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const displayDate = (d) => new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' }).format(d);
export const shiftDate = (date, amount) => { const d = new Date(`${date}T12:00:00`); d.setDate(d.getDate() + amount); return dateStr(d); };
