const request = require('supertest');
const app = require('../../src/app');
const { createGift } = require('../helpers');

async function registerUser(email = 'u@test.com') {
  const res = await request(app).post('/api/auth/register').send({ email, password: 'secret123', name: 'U' });
  return { id: res.body.id, token: res.body.token };
}
const auth = (token) => ({ Authorization: `Bearer ${token}` });

describe('POST /api/orders', () => {
  test('возвращает 201 при валидном запросе и достаточном балансе', async () => {
    const { token } = await registerUser();
    const gift = await createGift({ priceInPoints: 50 });
    const res = await request(app).post('/api/orders').set(auth(token)).send({ giftId: gift.id });
    expect(res.status).toBe(201);
    expect(res.body.status).toBe('pending');
  });

  test('возвращает 401 без авторизации', async () => {
    const gift = await createGift();
    const res = await request(app).post('/api/orders').send({ giftId: gift.id });
    expect(res.status).toBe(401);
  });

  test('возвращает 400 при недостатке баллов', async () => {
    const { token } = await registerUser();
    const gift = await createGift({ priceInPoints: 500 });
    const res = await request(app).post('/api/orders').set(auth(token)).send({ giftId: gift.id });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Not enough points');
  });
});

describe('GET /api/orders/my', () => {
  test('возвращает 200 и заказы текущего пользователя', async () => {
    const { token } = await registerUser();
    const gift = await createGift({ priceInPoints: 20 });
    await request(app).post('/api/orders').set(auth(token)).send({ giftId: gift.id });

    const res = await request(app).get('/api/orders/my').set(auth(token));
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].giftId).toBe(gift.id);
  });

  test('возвращает 401 без авторизации', async () => {
    const res = await request(app).get('/api/orders/my');
    expect(res.status).toBe(401);
  });
});

describe('DELETE /api/orders/:id', () => {
  test('возвращает 200 и отменяет заказ', async () => {
    const { token } = await registerUser();
    const gift = await createGift({ priceInPoints: 20 });
    const created = await request(app).post('/api/orders').set(auth(token)).send({ giftId: gift.id });

    const res = await request(app).delete(`/api/orders/${created.body.id}`).set(auth(token));
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('cancelled');
  });

  test('возвращает 400 при попытке отменить чужой заказ', async () => {
    const owner = await registerUser('owner@test.com');
    const stranger = await registerUser('stranger@test.com');
    const gift = await createGift({ priceInPoints: 20 });
    const created = await request(app).post('/api/orders').set(auth(owner.token)).send({ giftId: gift.id });

    const res = await request(app).delete(`/api/orders/${created.body.id}`).set(auth(stranger.token));
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Access denied');
  });
});
