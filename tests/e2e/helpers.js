const { expect } = require('@playwright/test');

let counter = 0;
const uniqueEmail = () => `user_${Date.now()}_${++counter}@test.com`;

// Быстрая регистрация через API: cookie с токеном сохраняется в контексте браузера
async function registerViaApi(page, { name = 'Тестер', password = 'secret123', email = uniqueEmail() } = {}) {
  const res = await page.request.post('/api/auth/register', { data: { name, email, password } });
  expect(res.status()).toBe(201);
  return { name, email, password };
}

// Заказ подарка со страницы каталога
async function orderGift(page, title) {
  await page.goto('/gifts');
  await giftCard(page, title).getByRole('button', { name: 'Оформить' }).click();
}

const giftCard = (page, title) => page.locator('.gift-item').filter({ has: page.getByRole('heading', { name: title }) });
const orderRow = (page, title) => page.locator('#orderList li').filter({ hasText: title });

module.exports = { uniqueEmail, registerViaApi, orderGift, giftCard, orderRow };
