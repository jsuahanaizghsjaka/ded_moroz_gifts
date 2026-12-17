const { defineConfig, devices } = require('@playwright/test');

// E2E-сервер работает на отдельном порту и с базой в памяти:
// каждый запуск начинается с чистой БД и 5 подарками из сидера,
// а ваш dev-сервер (порт 3000) и файл data/database.sqlite не затрагиваются.
const E2E_PORT = 3100;

module.exports = defineConfig({
  testDir: './tests/e2e',
  timeout: 30000,
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [['html', { open: 'never' }], ['list']],
  use: {
    baseURL: `http://localhost:${E2E_PORT}`,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: {
    command: 'node src/server.js',
    url: `http://localhost:${E2E_PORT}`,
    reuseExistingServer: false,
    timeout: 15000,
    env: { PORT: String(E2E_PORT), DB_FILE: ':memory:', NODE_ENV: 'test' },
  },
});
