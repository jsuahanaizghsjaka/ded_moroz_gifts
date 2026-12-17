const { test, expect } = require('@playwright/test');
const { registerViaApi, orderGift, orderRow } = require('./helpers');

test.describe('Профиль', () => {
  test('1. /profile отображает имя и email пользователя', async ({ page }) => {
    const user = await registerViaApi(page, { name: 'Снегурочка' });
    await page.goto('/profile');
    await expect(page.locator('#name')).toHaveText('Снегурочка');
    await expect(page.locator('body')).toContainText(user.email);
  });

  test('2. /profile отображает текущий баланс в #points', async ({ page }) => {
    await registerViaApi(page);
    await page.goto('/profile');
    await expect(page.locator('#points')).toHaveText('100');
  });

  test('3. После оформления заказа баланс в профиле становится меньше', async ({ page }) => {
    await registerViaApi(page);
    await orderGift(page, 'Сладости');
    await expect(page.locator('#msg')).toHaveText('Заказ оформлен!');

    await page.goto('/profile');
    await expect(page.locator('#points')).toHaveText('50');
  });

  test('4. После отмены заказа баланс возвращается к исходному', async ({ page }) => {
    await registerViaApi(page);
    await orderGift(page, 'Сладости');
    await expect(page.locator('#msg')).toHaveText('Заказ оформлен!');

    await page.goto('/orders');
    await orderRow(page, 'Сладости').getByRole('button', { name: 'Отменить' }).click();
    await expect(orderRow(page, 'Сладости').locator('.status')).toHaveText('cancelled');

    await page.goto('/profile');
    await expect(page.locator('#points')).toHaveText('100');
  });
});
