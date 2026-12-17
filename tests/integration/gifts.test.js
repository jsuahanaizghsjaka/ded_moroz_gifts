const request = require('supertest');
const app = require('../../src/app');
const { createGift } = require('../helpers');

describe('GET /api/gifts', () => {
  test('возвращает 200 и массив подарков', async () => {
    await createGift({ title: 'Первый' });
    await createGift({ title: 'Второй' });
    const res = await request(app).get('/api/gifts');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body).toHaveLength(2);
  });
});

describe('GET /api/gifts/:id', () => {
  test('возвращает 200 и объект подарка', async () => {
    const gift = await createGift({ title: 'Санки' });
    const res = await request(app).get(`/api/gifts/${gift.id}`);
    expect(res.status).toBe(200);
    expect(res.body.title).toBe('Санки');
  });

  test('возвращает 404 для несуществующего id', async () => {
    const res = await request(app).get('/api/gifts/99999');
    expect(res.status).toBe(404);
  });
});
