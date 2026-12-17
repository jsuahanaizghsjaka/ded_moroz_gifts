const request = require('supertest');
const app = require('../../src/app');

async function registerUser() {
  const res = await request(app)
    .post('/api/auth/register')
    .send({ email: 'me@test.com', password: 'secret123', name: 'Me' });
  return res.body.token;
}

describe('GET /api/me', () => {
  test('возвращает 200 и данные пользователя (id, email, name, points)', async () => {
    const token = await registerUser();
    const res = await request(app).get('/api/me').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ id: expect.any(Number), email: 'me@test.com', name: 'Me', points: 100 });
  });

  test('не возвращает поле passwordHash', async () => {
    const token = await registerUser();
    const res = await request(app).get('/api/me').set('Authorization', `Bearer ${token}`);
    expect(res.body).not.toHaveProperty('passwordHash');
  });

  test('возвращает 401 без авторизации', async () => {
    const res = await request(app).get('/api/me');
    expect(res.status).toBe(401);
  });
});
