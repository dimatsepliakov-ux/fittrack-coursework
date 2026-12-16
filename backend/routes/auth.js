const express = require('express');
const crypto = require('crypto');
const { promisify } = require('util');
const nodemailer = require('nodemailer');
const { createToken, requireAuth } = require('../lib/auth');

const router = express.Router();
const scrypt = promisify(crypto.scrypt);
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const publicUser = (row) => ({ id: row.id, username: row.username, email: row.email });
let cachedMailer = null;
let cachedMailerKey = '';

function getMailer() {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const from = process.env.SMTP_FROM;
  if (!host || !user || !pass || !from) return null;
  const key = [host, process.env.SMTP_PORT, process.env.SMTP_SECURE, user, pass, from].join('|');
  if (cachedMailer && cachedMailerKey === key) return cachedMailer;
  cachedMailerKey = key;
  cachedMailer = nodemailer.createTransport({
    host,
    port: Number(process.env.SMTP_PORT || 465),
    secure: String(process.env.SMTP_SECURE || 'true').toLowerCase() === 'true',
    auth: { user, pass },
  });
  return cachedMailer;
}

async function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const hash = await scrypt(password, salt, 64);
  return `${salt.toString('hex')}:${hash.toString('hex')}`;
}

async function verifyPassword(password, encoded) {
  const [saltHex, hashHex] = String(encoded || '').split(':');
  if (!saltHex || !hashHex) return false;
  const expected = Buffer.from(hashHex, 'hex');
  const actual = await scrypt(password, Buffer.from(saltHex, 'hex'), expected.length);
  return expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
}

function hashResetCode(userId, code) {
  return crypto.createHmac('sha256', process.env.JWT_SECRET).update(`${userId}:${code}`).digest('hex');
}

router.post('/forgot-password', async (req, res, next) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  if (!emailPattern.test(email) || email.length > 254) return res.status(400).json({ message: 'Введите корректный email.' });
  const mailer = getMailer();
  if (!mailer) return res.status(503).json({ message: 'Отправка писем не настроена. Добавьте параметры SMTP в .env.' });
  try {
    const userResult = await req.app.locals.pool.query('SELECT id, username, email FROM users WHERE email=$1', [email]);
    const user = userResult.rows[0];
    // Same response for existing and unknown accounts avoids account enumeration.
    if (!user) return res.json({ message: 'Если аккаунт зарегистрирован, код восстановления отправлен на указанную почту.' });
    const recent = await req.app.locals.pool.query(
      'SELECT created_at FROM password_reset_codes WHERE user_id=$1 AND created_at > NOW() - INTERVAL \'60 seconds\'', [user.id]
    );
    if (recent.rows[0]) return res.json({ message: 'Если аккаунт зарегистрирован, код восстановления отправлен на указанную почту.' });

    const code = String(crypto.randomInt(100000, 1000000));
    await req.app.locals.pool.query(
      `INSERT INTO password_reset_codes(user_id, code_hash, expires_at, created_at, attempts)
       VALUES($1,$2,NOW() + INTERVAL '10 minutes',NOW(),0)
       ON CONFLICT(user_id) DO UPDATE SET code_hash=EXCLUDED.code_hash, expires_at=EXCLUDED.expires_at, created_at=EXCLUDED.created_at, attempts=0`,
      [user.id, hashResetCode(user.id, code)]
    );
    try {
      await mailer.sendMail({
        from: process.env.SMTP_FROM,
        to: user.email,
        subject: 'Код восстановления пароля FitTrack',
        text: `Здравствуйте, ${user.username}!\n\nКод для смены пароля: ${code}\nОн действует 10 минут. Если вы не запрашивали смену пароля, просто проигнорируйте это письмо.`,
        html: `<p>Здравствуйте, ${escapeHtml(user.username)}!</p><p>Код для смены пароля:</p><p style="font-size:28px;font-weight:bold;letter-spacing:8px">${code}</p><p>Он действует 10 минут. Если вы не запрашивали смену пароля, просто проигнорируйте это письмо.</p>`,
      });
    } catch (error) {
      await req.app.locals.pool.query('DELETE FROM password_reset_codes WHERE user_id=$1', [user.id]);
      return next(error);
    }
    res.json({ message: 'Если аккаунт зарегистрирован, код восстановления отправлен на указанную почту.' });
  } catch (error) { next(error); }
});

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
}

router.post('/reset-password', async (req, res, next) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  const code = String(req.body?.code || '').trim();
  const password = String(req.body?.password || '');
  if (!emailPattern.test(email) || !/^\d{6}$/.test(code)) return res.status(400).json({ message: 'Проверьте email и шестизначный код.' });
  if (password.length < 8 || Buffer.byteLength(password, 'utf8') > 72) return res.status(400).json({ message: 'Новый пароль должен содержать от 8 до 72 байт.' });

  const pool = req.app.locals.pool;
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await client.query(
      `SELECT u.id, r.code_hash, r.expires_at, r.attempts
       FROM users u JOIN password_reset_codes r ON r.user_id=u.id
       WHERE u.email=$1 FOR UPDATE OF r`, [email]
    );
    const row = result.rows[0];
    if (!row || new Date(row.expires_at) <= new Date() || row.attempts >= 5) {
      if (row) await client.query('DELETE FROM password_reset_codes WHERE user_id=$1', [row.id]);
      await client.query('COMMIT');
      return res.status(400).json({ message: 'Код недействителен или истёк. Запросите новый код.' });
    }
    const expected = Buffer.from(row.code_hash, 'hex');
    const actual = Buffer.from(hashResetCode(row.id, code), 'hex');
    if (!crypto.timingSafeEqual(expected, actual)) {
      const attempts = Number(row.attempts) + 1;
      if (attempts >= 5) await client.query('DELETE FROM password_reset_codes WHERE user_id=$1', [row.id]);
      else await client.query('UPDATE password_reset_codes SET attempts=$1 WHERE user_id=$2', [attempts, row.id]);
      await client.query('COMMIT');
      return res.status(400).json({ message: attempts >= 5 ? 'Попытки закончились. Запросите новый код.' : 'Неверный код восстановления.' });
    }
    await client.query('UPDATE users SET password_hash=$1 WHERE id=$2', [await hashPassword(password), row.id]);
    await client.query('DELETE FROM password_reset_codes WHERE user_id=$1', [row.id]);
    await client.query('COMMIT');
    res.json({ message: 'Пароль изменён. Теперь войдите с новым паролем.' });
  } catch (error) {
    await client.query('ROLLBACK');
    next(error);
  } finally { client.release(); }
});

router.post('/register', async (req, res, next) => {
  const username = String(req.body?.username || '').trim();
  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');
  if (username.length < 2 || username.length > 30) return res.status(400).json({ message: 'Имя должно содержать от 2 до 30 символов.' });
  if (!emailPattern.test(email) || email.length > 254) return res.status(400).json({ message: 'Введите корректный email.' });
  if (password.length < 8 || Buffer.byteLength(password, 'utf8') > 72) return res.status(400).json({ message: 'Пароль должен содержать от 8 до 72 байт.' });
  try {
    const result = await req.app.locals.pool.query(
      'INSERT INTO users(username,email,password_hash) VALUES($1,$2,$3) RETURNING id,username,email',
      [username, email, await hashPassword(password)]
    );
    const user = publicUser(result.rows[0]);
    res.status(201).json({ token: createToken(user), user });
  } catch (error) {
    if (error.code === '23505') return res.status(409).json({ message: 'Этот email или логин уже зарегистрирован.' });
    next(error);
  }
});

router.post('/login', async (req, res, next) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');
  if (!email || !password) return res.status(400).json({ message: 'Введите email и пароль.' });
  try {
    const result = await req.app.locals.pool.query('SELECT id,username,email,password_hash FROM users WHERE email=$1', [email]);
    const row = result.rows[0];
    if (!row || !(await verifyPassword(password, row.password_hash))) return res.status(401).json({ message: 'Неверный email или пароль.' });
    const user = publicUser(row);
    res.json({ token: createToken(user), user });
  } catch (error) { next(error); }
});

router.get('/me', requireAuth, async (req, res, next) => {
  try {
    const result = await req.app.locals.pool.query('SELECT id,username,email FROM users WHERE id=$1', [req.auth.sub]);
    if (!result.rows[0]) return res.status(401).json({ message: 'Аккаунт не найден.' });
    res.json({ user: publicUser(result.rows[0]) });
  } catch (error) { next(error); }
});

module.exports = router;
