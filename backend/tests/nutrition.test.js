const { portionTotals } = require('../shared/nutrition');

const avocado = { calories: 160, protein: 2, fat: 14.7, carbs: 8.5 };

describe('Приложение Б — контрольный пример порции 75 г', () => {
  test('160 ккал на 100 г дают 120 ккал', () => {
    expect(portionTotals(avocado, 75).totalCalories).toBe(120);
  });

  test('белки, жиры и углеводы пересчитываются пропорционально массе', () => {
    expect(portionTotals(avocado, 75)).toEqual({
      totalCalories: 120,
      totalProtein: 1.5,
      totalFat: 11.03,
      totalCarbs: 6.38,
    });
  });

  test('нулевой макронутриент даёт ноль в порции', () => {
    expect(portionTotals({ calories: 0, protein: 0, fat: 0, carbs: 0 }, 75).totalCalories).toBe(0);
  });
});
