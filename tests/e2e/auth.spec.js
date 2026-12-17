const { test, expect } = require('@playwright/test');
const { uniqueEmail, registerViaApi } = require('./helpers');

test.describe('Авторизация', () => {
  test('1. Главная открывается и содержит заголовок «Дед Мороз»', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/Дед Мороз/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/Дед\S* Мороз/);
  });

  test('2. Гость видит ссылки «Войти» и «Регистрация»', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('link', { name: 'Войти' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Регистрация' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Выйти' })).toHaveCount(0);
  });

  test('3. Авторизованный видит «Профиль», «Мои заказы», «Выйти»', async ({ page }) => {
    await registerViaApi(page);
    await page.goto('/');
    await expect(page.getByRole('link', { name: 'Профиль' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Мои заказы' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Выйти' })).toBeVisible();
  });

  test('4. /register отображает форму с полями name, email, password', async ({ page }) => {
    await page.goto('/register');
    await expect(page.locator('input[name="name"]')).toBeVisible();
    await expect(page.locator('input[name="email"]')).toBeVisible();
    await expect(page.locator('input[name="password"]')).toBeVisible();
  });

  test('5. Регистрация → /profile, баланс 100 баллов', async ({ page }) => {
    await page.goto('/register');
    await page.locator('input[name="name"]').fill('Новичок');
    await page.locator('input[name="email"]').fill(uniqueEmail());
    await page.locator('input[name="password"]').fill('secret123');
    await page.getByRole('button', { name: 'Создать аккаунт' }).click();

    await expect(page).toHaveURL(/\/profile$/);
    await expect(page.locator('#points')).toHaveText('100');
  });

  test('6. Регистрация с занятым email показывает ошибку', async ({ page }) => {
    const user = await registerViaApi(page);
    await page.context().clearCookies();

    await page.goto('/register');
    await page.locator('input[name="name"]').fill('Дубль');
    await page.locator('input[name="email"]').fill(user.email);
    await page.locator('input[name="password"]').fill('secret123');
    await page.getByRole('button', { name: 'Создать аккаунт' }).click();

    await expect(page.locator('#error')).toHaveText('Email already used');
    await expect(page).toHaveURL(/\/register$/);
  });

  test('7. Логин с корректными данными → /profile', async ({ page }) => {
    const user = await registerViaApi(page);
    await page.context().clearCookies();

    await page.goto('/login');
    await page.locator('input[name="email"]').fill(user.email);
    await page.locator('input[name="password"]').fill(user.password);
    await page.getByRole('button', { name: 'Войти' }).click();

    await expect(page).toHaveURL(/\/profile$/);
  });

  test('8. Логин с неверным паролем показывает ошибку в #error', async ({ page }) => {
    const user = await registerViaApi(page);
    await page.context().clearCookies();

    await page.goto('/login');
    await page.locator('input[name="email"]').fill(user.email);
    await page.locator('input[name="password"]').fill('wrong-password');
    await page.getByRole('button', { name: 'Войти' }).click();

    await expect(page.locator('#error')).toHaveText('Invalid password');
    await expect(page).toHaveURL(/\/login$/);
  });

  test('9. Кнопка «Выйти» возвращает на главную', async ({ page }) => {
    await registerViaApi(page);
    await page.goto('/');
    await page.getByRole('link', { name: 'Выйти' }).click();

    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole('link', { name: 'Войти' })).toBeVisible();
  });

  test('10. /profile без авторизации перенаправляет на /login', async ({ page }) => {
    await page.goto('/profile');
    await expect(page).toHaveURL(/\/login$/);
  });
});
