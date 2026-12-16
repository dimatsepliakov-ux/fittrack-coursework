const express = require('express');
const { badRequest, dateOnly, shiftUtcDate, validDate, validEntry, validFood, validRange } = require('../../shared/validation');

module.exports = (pool) => {
  const router = express.Router();

router.get('/api/foods', async (_req, res, next) => {
  try {
    const { rows } = await pool.query('SELECT * FROM foods ORDER BY is_favorite DESC, name');
    res.json(rows);
  } catch (error) { next(error); }
});

router.patch('/api/foods/:id/favorite', async (req, res, next) => {
  if (typeof req.body?.isFavorite !== 'boolean') return badRequest(res, 'isFavorite должен быть логическим значением.');
  try {
    const { rows } = await pool.query('UPDATE foods SET is_favorite=$1 WHERE id=$2 RETURNING *', [req.body.isFavorite, req.params.id]);
    if (!rows[0]) return res.status(404).json({ error: 'Продукт не найден.' });
    res.json(rows[0]);
  } catch (error) { next(error); }
});

router.post('/api/foods', async (req, res, next) => {
  if (!validFood(req.body)) return badRequest(res, 'Название должно быть до 120 символов; на 100 г допустимо до 1 000 ккал и до 100 г каждого нутриента.');
  try {
    const { name, calories, protein, fat, carbs } = req.body;
    const { rows } = await pool.query(
      'INSERT INTO foods(name, calories, protein, fat, carbs) VALUES($1,$2,$3,$4,$5) RETURNING *',
      [name.trim(), calories, protein, fat, carbs]
    );
    res.status(201).json(rows[0]);
  } catch (error) { next(error); }
});

router.put('/api/foods/:id', async (req, res, next) => {
  if (!validFood(req.body)) return badRequest(res, 'Название должно быть до 120 символов; на 100 г допустимо до 1 000 ккал и до 100 г каждого нутриента.');
  try {
    const { name, calories, protein, fat, carbs } = req.body;
    const { rows } = await pool.query(
      'UPDATE foods SET name=$1, calories=$2, protein=$3, fat=$4, carbs=$5 WHERE id=$6 RETURNING *',
      [name.trim(), calories, protein, fat, carbs, req.params.id]
    );
    if (!rows[0]) return res.status(404).json({ error: 'Продукт не найден.' });
    res.json(rows[0]);
  } catch (error) { next(error); }
});

router.delete('/api/foods/:id', async (req, res, next) => {
  try {
    const { rowCount } = await pool.query('DELETE FROM foods WHERE id=$1', [req.params.id]);
    if (!rowCount) return res.status(404).json({ error: 'Продукт не найден.' });
    res.status(204).end();
  } catch (error) { next(error); }
});

  return router;
};
