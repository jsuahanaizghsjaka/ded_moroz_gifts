# Подарки Деда Мороза: тестирование (Jest + Supertest + Playwright)

## Запуск
```
npm install
npx playwright install chromium
npx jest                  # unit + интеграционные (51 тест)
npx playwright test       # e2e (30 тестов)
npx playwright show-report
```

## Что где
- `tests/unit/services/` - unit-тесты authService, giftService, orderService (32)
- `tests/integration/` - API: auth, gifts, orders, profile (19)
- `tests/e2e/` - Playwright: auth, gifts, orders, profile (30)
- `jest.config.js`, `playwright.config.js`, `tests/unit/setup.js` - конфигурация

E2E-сервер стартует на порту 3100 с БД в памяти (`DB_FILE=:memory:`), чтобы тесты
не зависели от данных в `data/database.sqlite` и не трогали dev-сервер на 3000.

## Найденный дефект
`GET /profile` и `GET /orders` без авторизации отдавали JSON `{"error":"Unauthorized"}` (401)
вместо перенаправления на `/login`. Падал e2e-тест «Авторизация №10».
Исправление: добавлен `requirePageAuth` в `src/middlewares/auth.js`, подключён в `src/routes/pages.js`.
API-маршруты (`/api/*`) по-прежнему отвечают 401.

## Результат

Jest:
![Jest 51 passed](./screenshots/jest.png)

Playwright:
![Playwright 30 passed](./screenshots/playwright.png)
