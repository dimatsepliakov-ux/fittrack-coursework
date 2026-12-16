const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const authRouter = require('./routes/auth');
const { requireAuth } = require('./lib/auth');
const healthRouter = require('./modules/health/health.routes');
const foodsRouter = require('./modules/foods/foods.routes');
const diaryRouter = require('./modules/diary/diary.routes');
const goalsRouter = require('./modules/goals/goals.routes');
const recipesRouter = require('./modules/recipes/recipes.routes');
const historyRouter = require('./modules/history/history.routes');

function createApp(pool) {
  const app = express();
  app.locals.pool = pool;
  app.use(helmet());
  app.use(cors());
  app.use(express.json({ limit: '100kb' }));
  app.use(healthRouter());
  app.use('/api/auth', authRouter);
  app.use('/api', requireAuth);
  app.use(foodsRouter(pool));
  app.use(diaryRouter(pool));
  app.use(goalsRouter(pool));
  app.use(recipesRouter(pool));
  app.use(historyRouter(pool));

  app.use((req, res) => res.status(404).json({ error: `Маршрут ${req.method} ${req.path} не найден.` }));
  app.use((error, _req, res, _next) => {
    console.error(error);
    if (error.code === '23505') return res.status(409).json({ error: 'Продукт с таким названием уже существует.' });
    if (error.code === '23503') return res.status(409).json({ error: 'Нельзя удалить продукт, который уже есть в дневнике.' });
    res.status(500).json({ error: 'Внутренняя ошибка сервера.' });
  });
  return app;
}

module.exports = { createApp };
