const orderService = require('../../../src/services/orderService');
const { User, Gift, Order } = require('../../../src/models');
const { createUser, createGift, createOrder } = require('../../helpers');

describe('orderService.createOrder', () => {
  test("создаёт заказ 'pending', списывает баллы и уменьшает stock на 1", async () => {
    const user = await createUser({ points: 100 });
    const gift = await createGift({ priceInPoints: 30, stock: 5 });

    const order = await orderService.createOrder(user.id, gift.id);

    expect(order.status).toBe('pending');
    expect((await User.findByPk(user.id)).points).toBe(70);
    expect((await Gift.findByPk(gift.id)).stock).toBe(4);
  });

  test("выбрасывает 'Not enough points' при недостатке баллов", async () => {
    const user = await createUser({ points: 10 });
    const gift = await createGift({ priceInPoints: 50 });
    await expect(orderService.createOrder(user.id, gift.id)).rejects.toThrow('Not enough points');
  });

  test("выбрасывает 'Out of stock' при stock = 0", async () => {
    const user = await createUser();
    const gift = await createGift({ stock: 0 });
    await expect(orderService.createOrder(user.id, gift.id)).rejects.toThrow('Out of stock');
  });

  test("выбрасывает 'Gift not found' при несуществующем подарке", async () => {
    const user = await createUser();
    await expect(orderService.createOrder(user.id, 99999)).rejects.toThrow('Gift not found');
  });

  test('при ошибке не изменяет баланс пользователя и stock подарка', async () => {
    const user = await createUser({ points: 10 });
    const gift = await createGift({ priceInPoints: 50, stock: 3 });

    await expect(orderService.createOrder(user.id, gift.id)).rejects.toThrow();

    expect((await User.findByPk(user.id)).points).toBe(10);
    expect((await Gift.findByPk(gift.id)).stock).toBe(3);
    expect(await Order.count()).toBe(0);
  });
});

describe('orderService.getUserOrders', () => {
  test('возвращает только заказы указанного пользователя', async () => {
    const u1 = await createUser();
    const u2 = await createUser();
    const gift = await createGift();
    await createOrder(u1, gift);
    await createOrder(u1, gift);
    await createOrder(u2, gift);

    const orders = await orderService.getUserOrders(u1.id);
    expect(orders).toHaveLength(2);
    expect(orders.every((o) => o.userId === u1.id)).toBe(true);
  });

  test('возвращает пустой массив для пользователя без заказов', async () => {
    const user = await createUser();
    expect(await orderService.getUserOrders(user.id)).toEqual([]);
  });
});

describe('orderService.cancelOrder', () => {
  test("меняет статус на 'cancelled', возвращает баллы и товар на склад", async () => {
    const user = await createUser({ points: 100 });
    const gift = await createGift({ priceInPoints: 30, stock: 5 });
    const order = await orderService.createOrder(user.id, gift.id);

    await orderService.cancelOrder(order.id, user.id);

    expect((await Order.findByPk(order.id)).status).toBe('cancelled');
    expect((await User.findByPk(user.id)).points).toBe(100);
    expect((await Gift.findByPk(gift.id)).stock).toBe(5);
  });

  test("выбрасывает 'Cannot cancel delivered' для доставленного заказа", async () => {
    const user = await createUser();
    const gift = await createGift();
    const order = await createOrder(user, gift, 'delivered');
    await expect(orderService.cancelOrder(order.id, user.id)).rejects.toThrow('Cannot cancel delivered');
  });

  test("выбрасывает 'Already cancelled' при повторной отмене", async () => {
    const user = await createUser();
    const gift = await createGift();
    const order = await orderService.createOrder(user.id, gift.id);
    await orderService.cancelOrder(order.id, user.id);
    await expect(orderService.cancelOrder(order.id, user.id)).rejects.toThrow('Already cancelled');
  });

  test("выбрасывает 'Access denied' при попытке отменить чужой заказ", async () => {
    const owner = await createUser();
    const stranger = await createUser();
    const gift = await createGift();
    const order = await createOrder(owner, gift);
    await expect(orderService.cancelOrder(order.id, stranger.id)).rejects.toThrow('Access denied');
  });

  test("выбрасывает 'Order not found' при несуществующем заказе", async () => {
    const user = await createUser();
    await expect(orderService.cancelOrder(99999, user.id)).rejects.toThrow('Order not found');
  });
});
