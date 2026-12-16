import test from 'node:test';
import assert from 'node:assert/strict';
import { estimateGoals } from './calculateGoals.js';

test('ФТ-05 расчёт норм для поддержания веса', () => {
  const result = estimateGoals({ sex: 'female', age: '25', height: '170', weight: '60', targetWeight: '60', activity: '1.2' });
  assert.equal(result.error, undefined);
  assert.deepEqual(result.goals, { calories: '1650', protein: '83', fat: '55', carbs: '206' });
  assert.match(result.estimate, /поддержания веса/);
});

test('ФТ-05 расчёт норм для снижения веса', () => {
  const result = estimateGoals({ sex: 'male', age: '30', height: '180', weight: '90', targetWeight: '80', activity: '1.55' });
  assert.deepEqual(result.goals, { calories: '2500', protein: '125', fat: '83', carbs: '313' });
  assert.match(result.estimate, /снижения веса/);
});

test('ФТ-05 расчёт норм для набора веса', () => {
  const result = estimateGoals({ sex: 'female', age: '25', height: '170', weight: '60', targetWeight: '70', activity: '1.2' });
  assert.deepEqual(result.goals, { calories: '1800', protein: '90', fat: '60', carbs: '225' });
  assert.match(result.estimate, /набора веса/);
});

test('ФТ-05 возраст младше 18 лет не рассчитывается', () => {
  const result = estimateGoals({ sex: 'female', age: '17', height: '170', weight: '60', targetWeight: '55', activity: '1.2' });
  assert.equal(result.goals, undefined);
  assert.match(result.error, /от 18 лет/);
});
