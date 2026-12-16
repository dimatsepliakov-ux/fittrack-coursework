const mealTypes = new Set(['breakfast', 'lunch', 'dinner', 'snack']);

function validEntry(body) {
  return body && Number.isInteger(Number(body.foodId)) && Number(body.foodId) > 0 &&
    mealTypes.has(body.mealType) && Number.isFinite(Number(body.quantity)) && Number(body.quantity) > 0 &&
    Number(body.quantity) <= 100000 && (!body.eatenAt || !Number.isNaN(Date.parse(body.eatenAt)));
}

function badRequest(res, message) {
  return res.status(400).json({ error: message });
}

function validDate(date) {
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const parsed = new Date(`${date}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date;
}

function dateOnly(value) {
  return value instanceof Date ? value.toISOString().slice(0, 10) : String(value).slice(0, 10);
}

function validFood(body) {
  if (!body || typeof body.name !== 'string' || !body.name.trim() || body.name.trim().length > 120) return false;
  return ['calories', 'protein', 'fat', 'carbs'].every((key) => {
    const value = Number(body[key]);
    const maximum = key === 'calories' ? 1000 : 100;
    return body[key] !== undefined && Number.isFinite(value) && value >= 0 && value <= maximum;
  });
}

function shiftUtcDate(date, amount) {
  const shifted = new Date(`${date}T00:00:00Z`);
  shifted.setUTCDate(shifted.getUTCDate() + amount);
  return shifted.toISOString().slice(0, 10);
}

function validRange(from, to, maximumDays = 366) {
  if (!validDate(from) || !validDate(to) || from > to) return false;
  return (Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86400000 < maximumDays;
}

module.exports = { badRequest, dateOnly, mealTypes, shiftUtcDate, validDate, validEntry, validFood, validRange };
