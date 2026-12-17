const { test, expect } = require('@playwright/test');
const { registerViaApi, orderGift, giftCard, orderRow } = require('./helpers');

// Сидер: «Сладости» — 50 баллов, «Настольная игра» — 200 баллов. Стартовый баланс 100.
const CHEAP = { title: 'Сладости', price: 50 };
const EXPENSIVE = { title: 'Настольная игра', price: 200 };

test.describe('Заказы', () => {
  test.beforeEach(async ({ page }) => {
    await registerViaApi(page);
  });

  test('1. Оформление при достаточном балансе → «Заказ оформлен!»', async ({ page }) => {
    await orderGift(page, CHEAP.title);
    await expect(page.locator('#msg')).toHaveText('Заказ оформлен!');
  });

  test('2. После оформления баланс в шапке каталога уменьшается на цену', async ({ page }) => {
    await page.goto('/gifts');
    await expect(page.locator('#points')).toHaveText('100');
    await giftCard(page, CHEAP.title).getByRole('button', { name: 'Оформить' }).click();
    await expect(page.locator('#points')).toHaveText(String(100 - CHEAP.price));
  });

  test('3. Недостаток баллов → сообщение об ошибке', async ({ page }) => {
    await orderGift(page, EXPENSIVE.title);
    await expect(page.locator('#msg')).toHaveText('Not enough points');
    await expect(page.locator('#points')).toHaveText('100');
  });

  test('4. Оформленный заказ появляется на /orders', async ({ page }) => {
    await orderGift(page, CHEAP.title);
    await expect(page.locator('#msg')).toHaveText('Заказ оформлен!');
    await page.goto('/orders');
    await expect(orderRow(page, CHEAP.title)).toHaveCount(1);
  });

  test('5. В строке заказа название подарка и цена в баллах', async ({ page }) => {
    await orderGift(page, CHEAP.title);
    await expect(page.locator('#msg')).toHaveText('Заказ оформлен!');
    await page.goto('/orders');
    const row = orderRow(page, CHEAP.title);
    await expect(row).toContainText(CHEAP.title);
    await expect(row).toContainText(`${CHEAP.price} баллов`);
  });

  test('6. Статус нового заказа — pending', async ({ page }) => {
    await orderGift(page, CHEAP.title);
    await expect(page.locator('#msg')).toHaveText('Заказ оформлен!');
    await page.goto('/orders');
    await expect(orderRow(page, CHEAP.title).locator('.status')).toHaveText('pending');
  });

  test('7. Кнопка «Отменить» есть у заказа pending', async ({ page }) => {
    await orderGift(page, CHEAP.title);
    await expect(page.locator('#msg')).toHaveText('Заказ оформлен!');
    await page.goto('/orders');
    await expect(orderRow(page, CHEAP.title).getByRole('button', { name: 'Отменить' })).toBeVisible();
  });

  test('8. После «Отменить» статус меняется на cancelled', async ({ page }) => {
    await orderGift(page, CHEAP.title);
    await expect(page.locator('#msg')).toHaveText('Заказ оформлен!');
    await page.goto('/orders');
    await orderRow(page, CHEAP.title).getByRole('button', { name: 'Отменить' }).click();
    await expect(orderRow(page, CHEAP.title).locator('.status')).toHaveText('cancelled');
  });

  test('9. После отмены кнопка «Отменить» исчезает', async ({ page }) => {
    await orderGift(page, CHEAP.title);
    await expect(page.locator('#msg')).toHaveText('Заказ оформлен!');
    await page.goto('/orders');
    await orderRow(page, CHEAP.title).getByRole('button', { name: 'Отменить' }).click();
    await expect(orderRow(page, CHEAP.title).locator('.status')).toHaveText('cancelled');
    await expect(page.getByRole('button', { name: 'Отменить' })).toHaveCount(0);
  });

  test('10. После отмены баланс в профиле восстанавливается', async ({ page }) => {
    await orderGift(page, CHEAP.title);
    await expect(page.locator('#msg')).toHaveText('Заказ оформлен!');
    await page.goto('/orders');
    await orderRow(page, CHEAP.title).getByRole('button', { name: 'Отменить' }).click();
    await expect(orderRow(page, CHEAP.title).locator('.status')).toHaveText('cancelled');

    await page.goto('/profile');
    await expect(page.locator('#points')).toHaveText('100');
  });
});
