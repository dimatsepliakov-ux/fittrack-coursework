import { fmt } from '../../shared/format.js';

export function estimateGoals(goalProfile) {
  const age = Number(goalProfile.age);
  const height = Number(goalProfile.height);
  const weight = Number(goalProfile.weight);
  const targetWeight = Number(goalProfile.targetWeight);
  const activity = Number(goalProfile.activity);
  if (!Number.isInteger(age) || age < 18 || age > 100 || height < 120 || height > 230 || weight < 30 || weight > 300 || targetWeight < 30 || targetWeight > 300) {
    return { error: 'Для расчёта укажи возраст от 18 лет, рост 120–230 см и текущий и целевой вес от 30 до 300 кг.' };
  }
  const resting = 10 * weight + 6.25 * height - 5 * age + (goalProfile.sex === 'male' ? 5 : -161);
  const maintenance = resting * activity;
  const direction = targetWeight < weight ? 0.85 : targetWeight > weight ? 1.1 : 1;
  const calories = Math.max(1000, Math.round((maintenance * direction) / 50) * 50);
  const protein = Math.round(calories * 0.2 / 4);
  const fat = Math.round(calories * 0.3 / 9);
  const carbs = Math.round((calories - protein * 4 - fat * 9) / 4);
  const goalLabel = targetWeight < weight ? 'снижения веса' : targetWeight > weight ? 'набора веса' : 'поддержания веса';
  return {
    goals: { calories: String(calories), protein: String(protein), fat: String(fat), carbs: String(carbs) },
    estimate: `Оценка поддержания: около ${fmt(maintenance)} ккал. Для ${goalLabel} предложено ${fmt(calories)} ккал в день. Значения КБЖУ можно изменить вручную.`,
  };
}
