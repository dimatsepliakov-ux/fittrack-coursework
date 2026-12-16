const express = require('express');
const { badRequest, mealTypes, validDate, validEntry } = require('../../shared/validation');

module.exports = (pool) => {
  const router = express.Router();

router.get('/api/entries', async (req, res, next) => {
  const date = req.query.date || new Date().toISOString().slice(0, 10);
  if (!validDate(date)) return badRequest(res, 'Дата должна быть корректной датой в формате ГГГГ-ММ-ДД.');
  try {
    const { rows } = await pool.query(
      `SELECT e.id, e.food_id AS "foodId", e.meal_type AS "mealType", e.quantity,
              e.eaten_at AS "eatenAt", f.name, f.calories, f.protein, f.fat, f.carbs,
              ROUND(f.calories * e.quantity / 100, 2) AS "totalCalories",
              ROUND(f.protein * e.quantity / 100, 2) AS "totalProtein",
              ROUND(f.fat * e.quantity / 100, 2) AS "totalFat",
              ROUND(f.carbs * e.quantity / 100, 2) AS "totalCarbs"
         FROM meal_entries e JOIN foods f ON f.id=e.food_id
        WHERE (e.eaten_at AT TIME ZONE 'UTC')::date = $1::date
        ORDER BY e.eaten_at, e.id`, [date]
    );
    res.json(rows);
  } catch (error) { next(error); }
});

router.post('/api/entries', async (req, res, next) => {
  if (!validEntry(req.body)) return badRequest(res, 'Проверьте продукт, приём пищи, количество и дату.');
  try {
    const { foodId, mealType, quantity, eatenAt } = req.body;
    const { rows } = await pool.query(
      `INSERT INTO meal_entries(food_id, meal_type, quantity, eaten_at)
       VALUES($1,$2,$3,COALESCE($4::timestamptz,NOW())) RETURNING id, food_id AS "foodId", meal_type AS "mealType", quantity, eaten_at AS "eatenAt"`,
      [foodId, mealType, quantity, eatenAt || null]
    );
    res.status(201).json(rows[0]);
  } catch (error) {
    if (error.code === '23503') return res.status(404).json({ error: 'Продукт не найден.' });
    next(error);
  }
});

router.put('/api/entries/:id', async (req, res, next) => {
  if (!validEntry(req.body)) return badRequest(res, 'Проверьте продукт, приём пищи, количество и дату.');
  try {
    const { foodId, mealType, quantity, eatenAt } = req.body;
    const { rows } = await pool.query(
      `UPDATE meal_entries SET food_id=$1, meal_type=$2, quantity=$3, eaten_at=COALESCE($4::timestamptz,eaten_at)
       WHERE id=$5 RETURNING id, food_id AS "foodId", meal_type AS "mealType", quantity, eaten_at AS "eatenAt"`,
      [foodId, mealType, quantity, eatenAt || null, req.params.id]
    );
    if (!rows[0]) return res.status(404).json({ error: 'Запись не найдена.' });
    res.json(rows[0]);
  } catch (error) { next(error); }
});

router.delete('/api/entries/:id', async (req, res, next) => {
  try {
    const { rowCount } = await pool.query('DELETE FROM meal_entries WHERE id=$1', [req.params.id]);
    if (!rowCount) return res.status(404).json({ error: 'Запись не найдена.' });
    res.status(204).end();
  } catch (error) { next(error); }
});

router.get('/api/summary', async (req, res, next) => {
  const date = req.query.date || new Date().toISOString().slice(0, 10);
  if (!validDate(date)) return badRequest(res, 'Дата должна быть корректной датой в формате ГГГГ-ММ-ДД.');
  try {
    const { rows } = await pool.query(
      `SELECT COUNT(*)::int AS entries,
              COALESCE(ROUND(SUM(f.calories*e.quantity/100),1),0) AS calories,
              COALESCE(ROUND(SUM(f.protein*e.quantity/100),1),0) AS protein,
              COALESCE(ROUND(SUM(f.fat*e.quantity/100),1),0) AS fat,
              COALESCE(ROUND(SUM(f.carbs*e.quantity/100),1),0) AS carbs
         FROM meal_entries e JOIN foods f ON f.id=e.food_id
        WHERE (e.eaten_at AT TIME ZONE 'UTC')::date=$1::date`, [date]
    );
    res.json({ date, ...rows[0] });
  } catch (error) { next(error); }
});

router.post('/api/entries/copy', async (req, res, next) => {
  const { fromDate, toDate, mealTypes: selectedMeals } = req.body || {};
  if (!validDate(fromDate) || !validDate(toDate) || fromDate === toDate ||
      (selectedMeals !== undefined && (!Array.isArray(selectedMeals) || selectedMeals.some((meal) => !mealTypes.has(meal))))) {
    return badRequest(res, 'Укажите разные корректные даты и допустимые приёмы пищи.');
  }
  try {
    const { rowCount } = await pool.query(
      `INSERT INTO meal_entries(food_id,meal_type,quantity,eaten_at)
       SELECT e.food_id,e.meal_type,e.quantity,($2::date + (e.eaten_at AT TIME ZONE 'UTC')::time) AT TIME ZONE 'UTC'
       FROM meal_entries e WHERE (e.eaten_at AT TIME ZONE 'UTC')::date=$1::date
         AND ($3::text[] IS NULL OR e.meal_type=ANY($3::text[]))`,
      [fromDate, toDate, selectedMeals ?? null]
    );
    res.status(201).json({ copied: rowCount, fromDate, toDate });
  } catch (error) { next(error); }
});

  return router;
};
