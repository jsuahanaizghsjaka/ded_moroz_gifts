const request = require('supertest');
const app = require('../../src/app');

const valid = { email: 'ded@test.com', password: 'secret123', name: 'Ded' };

describe('POST /api/auth/register', () => {
  test('возвращает 201 и объект с id, email, name, token', async () => {
    const res = await request(app).post('/api/auth/register').send(valid);
    expect(res.status).toBe(201);
    expect(res.body).toEqual(expect.objectContaining({ email: valid.email, name: valid.name }));
    expect(res.body.id).toBeDefined();
    expect(typeof res.body.token).toBe('string');
  });

  test('возвращает 400 при дублирующемся email', async () => {
    await request(app).post('/api/auth/register').send(valid);
    const res = await request(app).post('/api/auth/register').send(valid);
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Email already used');
  });

  test('возвращает 400 при коротком пароле', async () => {
    const res = await request(app).post('/api/auth/register').send({ ...valid, password: '123' });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Password too short');
  });
});

describe('POST /api/auth/login', () => {
  test('возвращает 200 и JWT при корректных данных', async () => {
    await request(app).post('/api/auth/register').send(valid);
    const res = await request(app).post('/api/auth/login').send({ email: valid.email, password: valid.password });
    expect(res.status).toBe(200);
    expect(typeof res.body.token).toBe('string');
  });

  test('возвращает 401 при неверном пароле', async () => {
    await request(app).post('/api/auth/register').send(valid);
    const res = await request(app).post('/api/auth/login').send({ email: valid.email, password: 'wrong-pass' });
    expect(res.status).toBe(401);
  });
});

describe('POST /api/auth/logout', () => {
  test('очищает cookie token и возвращает 200', async () => {
    const res = await request(app).post('/api/auth/logout');
    expect(res.status).toBe(200);
    const cookies = res.headers['set-cookie'] || [];
    const tokenCookie = cookies.find((c) => c.startsWith('token='));
    expect(tokenCookie).toBeDefined();
    expect(tokenCookie).toMatch(/^token=;/);
    expect(tokenCookie).toMatch(/Expires=Thu, 01 Jan 1970/);
  });
});
