const authService = require('../../../src/services/authService');
const { User } = require('../../../src/models');
const { createUser } = require('../../helpers');

const valid = { email: 'ded@test.com', password: 'secret123', name: 'Ded' };

describe('authService.register', () => {
  test('успешно создаёт пользователя и возвращает { user, token }', async () => {
    const result = await authService.register(valid);
    expect(result.user.email).toBe('ded@test.com');
    expect(result.user.name).toBe('Ded');
    expect(typeof result.token).toBe('string');
    expect(await User.count()).toBe(1);
  });

  test("выбрасывает 'Email already used' при дублирующемся email", async () => {
    await authService.register(valid);
    await expect(authService.register(valid)).rejects.toThrow('Email already used');
  });

  test("выбрасывает 'Password too short' при пароле короче 6 символов", async () => {
    await expect(authService.register({ ...valid, password: '12345' })).rejects.toThrow('Password too short');
  });

  test('новому пользователю начисляется стартовый баланс 100 баллов', async () => {
    const { user } = await authService.register(valid);
    expect(user.points).toBe(100);
  });
});

describe('authService.login', () => {
  test('возвращает JWT-токен при корректных email и пароле', async () => {
    await authService.register(valid);
    const { user, token } = await authService.login({ email: valid.email, password: valid.password });
    expect(typeof token).toBe('string');
    expect(authService.verifyToken(token).id).toBe(user.id);
  });

  test("выбрасывает 'User not found' при несуществующем email", async () => {
    await expect(authService.login({ email: 'no@test.com', password: 'secret123' })).rejects.toThrow('User not found');
  });

  test("выбрасывает 'Invalid password' при неверном пароле", async () => {
    await authService.register(valid);
    await expect(authService.login({ email: valid.email, password: 'wrong-pass' })).rejects.toThrow('Invalid password');
  });
});

describe('authService.verifyToken', () => {
  test('возвращает payload с id для валидного токена', async () => {
    const { user, token } = await authService.register(valid);
    const payload = authService.verifyToken(token);
    expect(payload).toMatchObject({ id: user.id });
  });
});
