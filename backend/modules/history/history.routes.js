const express = require('express');
const { badRequest, dateOnly, shiftUtcDate, validDate, validEntry, validFood, validRange } = require('../../shared/validation');

module.exports = (pool) => {
  const router = express.Router();

router.get('/api/history', async (req, res, next) => {
  const { from, to } = req.query;
  if (!validRange(from, to)) return badRequest(res, 'Период должен быть корректным и не превышать 366 дней.');
  try {
    const { rows } = await pool.query(
      `SELECT (e.eaten_at AT TIME ZONE 'UTC')::date AS date,
              ROUND(SUM(f.calories*e.quantity/100),1) AS calories,
              ROUND(SUM(f.protein*e.quantity/100),1) AS protein,
              ROUND(SUM(f.fat*e.quantity/100),1) AS fat,
              ROUND(SUM(f.carbs*e.quantity/100),1) AS carbs,
              COUNT(*)::int AS entries
         FROM meal_entries e JOIN foods f ON f.id=e.food_id
        WHERE (e.eaten_at AT TIME ZONE 'UTC')::date BETWEEN $1::date AND $2::date
        GROUP BY 1 ORDER BY 1`, [from, to]
    );
    res.json(rows.map((row) => ({ ...row, date: dateOnly(row.date) })));
  } catch (error) { next(error); }
});

router.get('/api/calendar', async (req, res, next) => {
  const year = Number(req.query.year); const month = Number(req.query.month);
  if (!Number.isInteger(year) || year < 2000 || year > 2100 || !Number.isInteger(month) || month < 1 || month > 12) return badRequest(res, 'Укажите корректные год и месяц.');
  try {
    const { rows } = await pool.query(
      `SELECT (e.eaten_at AT TIME ZONE 'UTC')::date AS date, COUNT(*)::int AS entries
       FROM meal_entries e WHERE date_trunc('month',e.eaten_at AT TIME ZONE 'UTC') = make_date($1,$2,1)::timestamp
       GROUP BY 1 ORDER BY 1`, [year, month]
    );
    res.json(rows.map((row) => ({ date: dateOnly(row.date), entries: row.entries })));
  } catch (error) { next(error); }
});

router.get('/api/streak', async (_req, res, next) => {
  try {
    const { rows } = await pool.query(
      `SELECT DISTINCT (eaten_at AT TIME ZONE 'UTC')::date AS date FROM meal_entries
       WHERE eaten_at >= NOW() - INTERVAL '400 days' ORDER BY date DESC`
    );
    const dates = new Set(rows.map((row) => dateOnly(row.date)));
    const today = new Date().toISOString().slice(0, 10);
    let cursor = new Date(`${dates.has(today) ? today : shiftUtcDate(today, -1)}T00:00:00Z`);
    let days = 0;
    while (dates.has(cursor.toISOString().slice(0, 10))) { days += 1; cursor.setUTCDate(cursor.getUTCDate() - 1); }
    res.json({ days });
  } catch (error) { next(error); }
});

  return router;
};
