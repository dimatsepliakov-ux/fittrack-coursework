const express = require('express');
const { badRequest, mealTypes } = require('../../shared/validation');

module.exports = (pool) => {
  const router = express.Router();

router.get('/api/recipes', async (_req, res, next) => {
  try {
    const { rows } = await pool.query(
      `SELECT r.id, r.name, r.created_at AS "createdAt",
              COALESCE(json_agg(json_build_object('foodId', f.id, 'name', f.name, 'quantity', ri.quantity,
                'calories', ROUND(f.calories*ri.quantity/100,1), 'protein', ROUND(f.protein*ri.quantity/100,1),
                'fat', ROUND(f.fat*ri.quantity/100,1), 'carbs', ROUND(f.carbs*ri.quantity/100,1)) ORDER BY ri.id)
                FILTER (WHERE ri.id IS NOT NULL), '[]'::json) AS items,
              COALESCE(ROUND(SUM(f.calories*ri.quantity/100),1),0) AS calories,
              COALESCE(ROUND(SUM(f.protein*ri.quantity/100),1),0) AS protein,
              COALESCE(ROUND(SUM(f.fat*ri.quantity/100),1),0) AS fat,
              COALESCE(ROUND(SUM(f.carbs*ri.quantity/100),1),0) AS carbs
         FROM recipes r LEFT JOIN recipe_items ri ON ri.recipe_id=r.id
         LEFT JOIN foods f ON f.id=ri.food_id GROUP BY r.id ORDER BY r.name`
    );
    res.json(rows);
  } catch (error) { next(error); }
});

router.post('/api/recipes', async (req, res, next) => {
  const { name, items } = req.body || {};
  if (typeof name !== 'string' || !name.trim() || name.trim().length > 120 || !Array.isArray(items) || items.length < 1 || items.length > 30 ||
      items.some((item) => !Number.isInteger(Number(item.foodId)) || Number(item.foodId) <= 0 || !Number.isFinite(Number(item.quantity)) || Number(item.quantity) <= 0 || Number(item.quantity) > 100000)) {
    return badRequest(res, 'Укажите название до 120 символов и от 1 до 30 продуктов с порцией до 100 000 г.');
  }
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const { rows } = await client.query('INSERT INTO recipes(name) VALUES($1) RETURNING id', [name.trim()]);
    for (const item of items) await client.query('INSERT INTO recipe_items(recipe_id,food_id,quantity) VALUES($1,$2,$3)', [rows[0].id, item.foodId, item.quantity]);
    await client.query('COMMIT');
    res.status(201).json({ id: rows[0].id, name: name.trim() });
  } catch (error) {
    await client.query('ROLLBACK');
    if (error.code === '23503') return res.status(404).json({ error: 'Один из продуктов не найден.' });
    next(error);
  } finally { client.release(); }
});

router.put('/api/recipes/:id', async (req, res, next) => {
  const { name, items } = req.body || {};
  if (typeof name !== 'string' || !name.trim() || name.trim().length > 120 || !Array.isArray(items) || items.length < 1 || items.length > 30 ||
      items.some((item) => !Number.isInteger(Number(item.foodId)) || Number(item.foodId) <= 0 || !Number.isFinite(Number(item.quantity)) || Number(item.quantity) <= 0 || Number(item.quantity) > 100000)) {
    return badRequest(res, 'Укажите название до 120 символов и от 1 до 30 продуктов с порцией до 100 000 г.');
  }
  const client = await pool.connect();
  let transaction = false;
  try {
    await client.query('BEGIN');
    transaction = true;
    const { rows } = await client.query('UPDATE recipes SET name=$1 WHERE id=$2 RETURNING id', [name.trim(), req.params.id]);
    if (!rows[0]) { await client.query('ROLLBACK'); transaction = false; return res.status(404).json({ error: 'Блюдо не найдено.' }); }
    await client.query('DELETE FROM recipe_items WHERE recipe_id=$1', [req.params.id]);
    for (const item of items) await client.query('INSERT INTO recipe_items(recipe_id,food_id,quantity) VALUES($1,$2,$3)', [req.params.id, item.foodId, item.quantity]);
    await client.query('COMMIT');
    transaction = false;
    res.json({ id: rows[0].id, name: name.trim() });
  } catch (error) {
    if (transaction) await client.query('ROLLBACK');
    if (error.code === '23505') return res.status(409).json({ error: 'Блюдо с таким названием уже существует.' });
    if (error.code === '23503') return res.status(404).json({ error: 'Один из продуктов не найден.' });
    next(error);
  } finally { client.release(); }
});

router.delete('/api/recipes/:id', async (req, res, next) => {
  try {
    const { rowCount } = await pool.query('DELETE FROM recipes WHERE id=$1', [req.params.id]);
    if (!rowCount) return res.status(404).json({ error: 'Блюдо не найдено.' });
    res.status(204).end();
  } catch (error) { next(error); }
});

router.post('/api/recipes/:id/apply', async (req, res, next) => {
  const { mealType, eatenAt } = req.body || {};
  if (!mealTypes.has(mealType) || (eatenAt && Number.isNaN(Date.parse(eatenAt)))) return badRequest(res, 'Проверьте приём пищи и дату.');
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const { rows } = await client.query('SELECT food_id AS "foodId", quantity FROM recipe_items WHERE recipe_id=$1 ORDER BY id', [req.params.id]);
    if (!rows.length) { await client.query('ROLLBACK'); return res.status(404).json({ error: 'Блюдо не найдено или в нём нет продуктов.' }); }
    for (const item of rows) await client.query(
      'INSERT INTO meal_entries(food_id,meal_type,quantity,eaten_at) VALUES($1,$2,$3,COALESCE($4::timestamptz,NOW()))',
      [item.foodId, mealType, item.quantity, eatenAt || null]
    );
    await client.query('COMMIT');
    res.status(201).json({ added: rows.length });
  } catch (error) { await client.query('ROLLBACK'); next(error); }
  finally { client.release(); }
});

  return router;
};
