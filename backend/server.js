const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');
const { createApp } = require('./app');

const port = Number(process.env.PORT || 5000);
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const app = createApp(pool);

let server;
async function start() {
  await pool.query(fs.readFileSync(path.join(__dirname, 'migrations.sql'), 'utf8'));
  server = app.listen(port, '0.0.0.0', () => console.log(`Food diary API listening on ${port}`));
}
start().catch((error) => { console.error('Database migrations failed:', error); process.exit(1); });
async function shutdown() { server.close(); await pool.end(); process.exit(0); }
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
