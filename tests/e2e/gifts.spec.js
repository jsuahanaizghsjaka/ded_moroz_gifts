const { test, expect } = require('@playwright/test');
const { registerViaApi } = require('./helpers');

test.describe('Подарки', () => {
  test('1. /gifts открывается и отображает список подарков', async ({ page }) => {
    await page.goto('/gifts');
    await expect(page.getByRole('heading', { name: 'Каталог подарков' })).toBeVisible();
    await expect(page.locator('#giftList')).toBeVisible();
  });

  test('2. В каталоге не менее 5 подарков', async ({ page }) => {
    await page.goto('/gifts');
    expect(await page.locator('.gift-item').count()).toBeGreaterThanOrEqual(5);
  });

  test('3. src у каждой картинки подарка не пустой', async ({ page }) => {
    await page.goto('/gifts');
    const images = page.locator('.gift-item img');
    const count = await images.count();
    expect(count).toBeGreaterThanOrEqual(5);
    for (let i = 0; i < count; i++) {
      await expect(images.nth(i)).toHaveAttribute('src', /.+/);
    }
  });

  test('4. Битый src → onerror подставляет /images/default-gift.png', async ({ page }) => {
    await page.goto('/gifts');
    const img = page.locator('.gift-item img').first();
    await img.evaluate((el) => { el.src = 'http://localhost:1/broken-image.png'; });
    await expect(img).toHaveAttribute('src', /\/images\/default-gift\.png$/);
  });

  test('5. Гость не видит кнопки «Оформить»', async ({ page }) => {
    await page.goto('/gifts');
    await expect(page.getByRole('button', { name: 'Оформить' })).toHaveCount(0);
  });

  test('6. Авторизованный видит «Оформить» у подарков со stock > 0', async ({ page }) => {
    await registerViaApi(page);
    await page.goto('/gifts');

    const cards = page.locator('.gift-item');
    const total = await cards.count();
    let inStock = 0;
    for (let i = 0; i < total; i++) {
      const text = await cards.nth(i).innerText();
      const stock = Number(/В наличии:\s*(\d+)/.exec(text)[1]);
      const button = cards.nth(i).getByRole('button', { name: 'Оформить' });
      if (stock > 0) {
        inStock += 1;
        await expect(button).toBeVisible();
        await expect(button).toBeEnabled();
      }
    }
    expect(inStock).toBeGreaterThan(0);
    await expect(page.getByRole('button', { name: 'Оформить' })).toHaveCount(total);
  });
});
