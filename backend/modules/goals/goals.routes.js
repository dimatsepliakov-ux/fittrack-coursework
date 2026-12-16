const express = require('express');
const { badRequest, dateOnly, shiftUtcDate, validDate, validEntry, validFood, validRange } = require('../../shared/validation');

module.exports = (pool) => {
  const router = express.Router();

router.get('/api/goals', async (_req, res, next) => {
  try {
    const { rows } = await pool.query('SELECT calories, protein, fat, carbs FROM daily_goals WHERE id=1');
    res.json(rows[0]);
  } catch (error) { next(error); }
});

router.put('/api/goals', async (req, res, next) => {
  const keys = ['calories', 'protein', 'fat', 'carbs'];
  if (!req.body || keys.some((key) => !Number.isFinite(Number(req.body[key])) || Number(req.body[key]) <= 0 || Number(req.body[key]) > (key === 'calories' ? 10000 : 1000))) {
    return badRequest(res, 'Укажите цели больше нуля: до 10 000 ккал и до 1 000 г для каждого нутриента.');
  }
  try {
    const { rows } = await pool.query(
      'UPDATE daily_goals SET calories=$1, protein=$2, fat=$3, carbs=$4, updated_at=NOW() WHERE id=1 RETURNING calories, protein, fat, carbs',
      keys.map((key) => Number(req.body[key]))
    );
    res.json(rows[0]);
  } catch (error) { next(error); }
});

  return router;
};
