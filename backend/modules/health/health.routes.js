const express = require('express');
module.exports = () => {
  const router = express.Router();
router.get('/health', async (_req, res) => {
  try {
    await _req.app.locals.pool.query('SELECT 1');
    res.json({ status: 'ok', database: 'connected' });
  } catch (_error) {
    res.status(503).json({ status: 'error', database: 'disconnected' });
  }
});
  return router;
};
