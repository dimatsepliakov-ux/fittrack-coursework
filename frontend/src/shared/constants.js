import { Beef, Coffee, Cookie, Salad } from 'lucide-react';

export const MEALS = [
  { id: 'breakfast', title: 'Завтрак', time: '07:00 — 11:00', Icon: Coffee },
  { id: 'lunch', title: 'Обед', time: '12:00 — 15:00', Icon: Salad },
  { id: 'dinner', title: 'Ужин', time: '18:00 — 21:00', Icon: Beef },
  { id: 'snack', title: 'Перекус', time: 'В течение дня', Icon: Cookie },
];

export const DEFAULT_GOALS = { calories: 2000, protein: 120, fat: 70, carbs: 250 };
export const EMPTY_GOAL_PROFILE = { sex: 'female', age: '', height: '', weight: '', targetWeight: '', activity: '1.2' };
export const FOOD_LIMITS = { calories: 1000, protein: 100, fat: 100, carbs: 100 };
export const blankFood = { name: '', calories: '', protein: '', fat: '', carbs: '' };
export const goalKeys = ['calories', 'protein', 'fat', 'carbs'];
export const goalProfileStorageKey = (userId) => `fittrack_goal_profile_${userId}`;
export const WEEKDAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
export const METRIC_LABELS = { calories: 'Калории', protein: 'Белки', fat: 'Жиры', carbs: 'Углеводы' };
