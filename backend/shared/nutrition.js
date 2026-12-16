function roundTo(value, digits) {
  const factor = 10 ** digits;
  return Math.round(Number((Number(value) * factor).toFixed(8))) / factor;
}

function portionTotals(food, quantity) {
  const ratio = Number(quantity) / 100;
  return {
    totalCalories: roundTo(Number(food.calories) * ratio, 2),
    totalProtein: roundTo(Number(food.protein) * ratio, 2),
    totalFat: roundTo(Number(food.fat) * ratio, 2),
    totalCarbs: roundTo(Number(food.carbs) * ratio, 2),
  };
}

module.exports = { portionTotals, roundTo };
