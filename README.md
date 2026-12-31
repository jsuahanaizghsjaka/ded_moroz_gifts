# Подарки Деда Мороза: тесты веб-приложения

Каталог подарков, где пользователь обменивает баллы на заказы. Главное в проекте тесты трёх уровней: отдельные функции, API и сценарии в браузере. Они нашли ошибку в приложении, и она исправлена.

| Уровень | Инструмент | Тестов | Что проверяют |
|---|---|---|---|
| Unit | Jest | 32 | вход, подарки, заказы |
| Интеграционные | Jest, Supertest | 19 | API: вход, подарки, заказы, профиль |
| E2E | Playwright | 30 | те же сценарии в браузере |

## Найденная ошибка

Без входа страницы `/profile` и `/orders` показывали JSON `{"error":"Unauthorized"}` вместо формы входа. Это поймал E2E-тест «Авторизация №10».

Исправление: проверка `requirePageAuth` в [`src/middlewares/auth.js`](src/middlewares/auth.js) перенаправляет на `/login`. Маршруты `/api/*` по-прежнему отвечают кодом 401.

## Результат

![Jest: 51 тест пройден](screenshots/jest.png)

![Playwright: 30 тестов пройдено](screenshots/playwright.png)

## Запуск

```bash
npm install
npm test                          # unit и интеграционные
npx playwright install chromium
npm run test:e2e                  # тесты в браузере
npm run report                    # отчёт Playwright
npm run dev                       # само приложение, http://localhost:3000
```

Файл `.env` не обязателен, пример лежит в [`.env.example`](.env.example). Тесты работают с базой в памяти и не трогают ваши данные.

## Технологии

Node.js, Express 5, EJS, Sequelize, SQLite, JWT, Jest, Supertest, Playwright.

## Структура

```text
src/services        логика: вход, подарки, заказы
src/routes          страницы и API
src/middlewares     проверка входа
tests/unit          тесты функций
tests/integration   тесты API
tests/e2e           тесты в браузере
```
