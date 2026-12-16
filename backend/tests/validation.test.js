const { validDate, validEntry, validFood, validRange } = require('../shared/validation');

const food = { name: 'Авокадо', calories: 160, protein: 2, fat: 14.7, carbs: 8.5 };
const entry = { foodId: 1, mealType: 'breakfast', quantity: 75, eatenAt: '2026-12-16T08:00:00Z' };

describe('Таблица 3.2 — продукт', () => {
  test('корректный продукт проходит проверку', () => {
    expect(validFood(food)).toBe(true);
  });

  test('пустое название отклоняется', () => {
    expect(validFood({ ...food, name: '   ' })).toBe(false);
  });

  test('название длиннее 120 символов отклоняется', () => {
    expect(validFood({ ...food, name: 'а'.repeat(121) })).toBe(false);
  });

  test('отрицательная калорийность отклоняется', () => {
    expect(validFood({ ...food, calories: -1 })).toBe(false);
  });

  test('калорийность больше 1000 на 100 г отклоняется', () => {
    expect(validFood({ ...food, calories: 1001 })).toBe(false);
  });

  test('макронутриент больше 100 г отклоняется', () => {
    expect(validFood({ ...food, protein: 100.1 })).toBe(false);
    expect(validFood({ ...food, fat: -0.1 })).toBe(false);
    expect(validFood({ ...food, carbs: 101 })).toBe(false);
  });
});

describe('Таблица 3.2 — запись дневника и дата', () => {
  test('корректная порция проходит проверку', () => {
    expect(validEntry(entry)).toBe(true);
  });

  test('нулевая, отрицательная и слишком большая масса отклоняются', () => {
    expect(validEntry({ ...entry, quantity: 0 })).toBe(false);
    expect(validEntry({ ...entry, quantity: -5 })).toBe(false);
    expect(validEntry({ ...entry, quantity: 100001 })).toBe(false);
  });

  test('тип приёма пищи вне breakfast/lunch/dinner/snack отклоняется', () => {
    expect(validEntry({ ...entry, mealType: 'brunch' })).toBe(false);
  });

  test('несуществующая календарная дата отклоняется', () => {
    expect(validDate('2026-02-31')).toBe(false);
    expect(validDate('16.12.2026')).toBe(false);
  });

  test('корректная дата и период принимаются', () => {
    expect(validDate('2026-12-16')).toBe(true);
    expect(validRange('2026-12-01', '2026-12-16')).toBe(true);
  });

  test('период, где начало позже конца, отклоняется', () => {
    expect(validRange('2026-12-16', '2026-12-01')).toBe(false);
  });
});
