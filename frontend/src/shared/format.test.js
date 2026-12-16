import test from 'node:test';
import assert from 'node:assert/strict';
import { macroValue, pluralDays, portionTotals, quantityValue } from './format.js';

const avocado = { calories: 160, protein: 2, fat: 14.7, carbs: 8.5 };

test('порция 75 г продукта 160 ккал на 100 г равна 120 ккал', () => {
  assert.deepEqual(portionTotals(avocado, 75), {
    calories: 120,
    protein: 1.5,
    fat: 11.03,
    carbs: 6.38,
  });
});

test('масса порции не превышает 100000 г и оставляет только цифры', () => {
  assert.equal(quantityValue('75 г'), '75');
  assert.equal(quantityValue('100001'), '100000');
  assert.equal(quantityValue('0'), '0');
});

test('калорийность выше 1000 и отрицательный нутриент не принимаются', () => {
  assert.equal(macroValue('1000', 'calories'), '1000');
  assert.equal(macroValue('1001', 'calories'), null);
  assert.equal(macroValue('-1', 'protein'), null);
  assert.equal(macroValue('100.1', 'fat'), null);
});

test('склонение дней для истории', () => {
  assert.equal(pluralDays(1), 'день');
  assert.equal(pluralDays(2), 'дня');
  assert.equal(pluralDays(5), 'дней');
  assert.equal(pluralDays(11), 'дней');
  assert.equal(pluralDays(21), 'день');
});
