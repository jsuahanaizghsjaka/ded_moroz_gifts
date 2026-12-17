const bcrypt = require('bcryptjs');
const { User, Gift, Order } = require('../src/models');

let counter = 0;

async function createUser(overrides = {}) {
  counter += 1;
  return User.create({
    email: `user${counter}_${Date.now()}@test.com`,
    passwordHash: await bcrypt.hash('secret123', 4),
    name: `User ${counter}`,
    points: 100,
    ...overrides,
  });
}

async function createGift(overrides = {}) {
  counter += 1;
  return Gift.create({
    title: `Gift ${counter}`,
    description: 'Test gift',
    priceInPoints: 50,
    stock: 10,
    ...overrides,
  });
}

async function createOrder(user, gift, status = 'pending') {
  return Order.create({ userId: user.id, giftId: gift.id, status });
}

module.exports = { createUser, createGift, createOrder };
