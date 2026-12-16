const request = require('supertest');
const { createApp } = require('../app');
const { createToken } = require('../lib/auth');

function appWith(query) {
  return createApp({
    query: jest.fn(query),
    connect: jest.fn(),
  });
}

const token = () => createToken({ id: 1, username: 'demo' });

describe('ФТ-08 и доступ к API', () => {
  test('GET /health сообщает, что база подключена', async () => {
    const app = appWith(async () => ({ rows: [{ ok: 1 }] }));
    const response = await request(app).get('/health');
    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: 'ok', database: 'connected' });
  });

  test('GET /health отвечает 503, если база недоступна', async () => {
    const app = appWith(async () => { throw new Error('connection refused'); });
    const response = await request(app).get('/health');
    expect(response.status).toBe(503);
    expect(response.body.database).toBe('disconnected');
  });

  test('защищённый маршрут без токена отвечает 401', async () => {
    const app = appWith(async () => ({ rows: [] }));
    const response = await request(app).get('/api/foods');
    expect(response.status).toBe(401);
  });

  test('неверный JWT отвечает 401', async () => {
    const app = appWith(async () => ({ rows: [] }));
    const response = await request(app).get('/api/foods').set('Authorization', 'Bearer not-a-token');
    expect(response.status).toBe(401);
  });

  test('с действующим токеном каталог читается', async () => {
    const app = appWith(async () => ({ rows: [{ id: 1, name: 'Авокадо' }] }));
    const response = await request(app).get('/api/foods').set('Authorization', `Bearer ${token()}`);
    expect(response.status).toBe(200);
    expect(response.body[0].name).toBe('Авокадо');
  });
});

describe('Таблица 3.2 — ответы API', () => {
  test('пустой продукт отклоняется с 400', async () => {
    const app = appWith(async () => ({ rows: [] }));
    const response = await request(app)
      .post('/api/foods')
      .set('Authorization', `Bearer ${token()}`)
      .send({ name: '', calories: 160, protein: 2, fat: 14.7, carbs: 8.5 });
    expect(response.status).toBe(400);
  });

  test('неверный тип приёма пищи отклоняется с 400', async () => {
    const app = appWith(async () => ({ rows: [] }));
    const response = await request(app)
      .post('/api/entries')
      .set('Authorization', `Bearer ${token()}`)
      .send({ foodId: 1, mealType: 'brunch', quantity: 75 });
    expect(response.status).toBe(400);
  });

  test('несуществующая дата дневника отклоняется с 400', async () => {
    const app = appWith(async () => ({ rows: [] }));
    const response = await request(app)
      .get('/api/entries?date=2026-02-31')
      .set('Authorization', `Bearer ${token()}`);
    expect(response.status).toBe(400);
  });

  test('история с перевёрнутым периодом отклоняется с 400', async () => {
    const app = appWith(async () => ({ rows: [] }));
    const response = await request(app)
      .get('/api/history?from=2026-12-16&to=2026-12-01')
      .set('Authorization', `Bearer ${token()}`);
    expect(response.status).toBe(400);
  });
});

describe('Регистрация, вход и почта', () => {
  test('короткий пароль при регистрации отклоняется с 400', async () => {
    const app = appWith(async () => ({ rows: [] }));
    const response = await request(app).post('/api/auth/register').send({
      username: 'Дима',
      email: 'demo@example.com',
      password: '1234567',
    });
    expect(response.status).toBe(400);
  });

  test('регистрация возвращает токен, если база приняла пользователя', async () => {
    const app = appWith(async (_sql, params) => ({ rows: [{ id: 3, username: params[0], email: params[1] }] }));
    const response = await request(app).post('/api/auth/register').send({
      username: 'Дима',
      email: 'Demo@Example.com',
      password: 'password1',
    });
    expect(response.status).toBe(201);
    expect(response.body.user.email).toBe('demo@example.com');
    expect(response.body.token.split('.')).toHaveLength(3);
    expect(response.body.user.password_hash).toBeUndefined();
  });

  test('вход без пароля отклоняется с 400', async () => {
    const app = appWith(async () => ({ rows: [] }));
    const response = await request(app).post('/api/auth/login').send({ email: 'demo@example.com', password: '' });
    expect(response.status).toBe(400);
  });

  test('неизвестный email при входе отвечает 401', async () => {
    const app = appWith(async () => ({ rows: [] }));
    const response = await request(app).post('/api/auth/login').send({ email: 'demo@example.com', password: 'password1' });
    expect(response.status).toBe(401);
  });

  test('повторный email отвечает 409', async () => {
    const app = appWith(async () => {
      const error = new Error('duplicate');
      error.code = '23505';
      throw error;
    });
    const response = await request(app).post('/api/auth/register').send({
      username: 'Дима',
      email: 'demo@example.com',
      password: 'password1',
    });
    expect(response.status).toBe(409);
  });

  test('без SMTP восстановление пароля отвечает 503', async () => {
    const app = appWith(async () => ({ rows: [] }));
    const response = await request(app).post('/api/auth/forgot-password').send({ email: 'demo@example.com' });
    expect(response.status).toBe(503);
  });

  test('код восстановления не из 6 цифр отвечает 400', async () => {
    const app = appWith(async () => ({ rows: [] }));
    const response = await request(app).post('/api/auth/reset-password').send({
      email: 'demo@example.com',
      code: '12',
      password: 'password1',
    });
    expect(response.status).toBe(400);
  });
});
