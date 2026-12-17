const giftService = require('../../../src/services/giftService');
const { Gift } = require('../../../src/models');
const { createGift } = require('../../helpers');

describe('giftService.getAllGifts', () => {
  test('возвращает пустой массив, если подарков нет', async () => {
    expect(await giftService.getAllGifts()).toEqual([]);
  });

  test('возвращает все подарки, отсортированные по id', async () => {
    const a = await createGift();
    const b = await createGift();
    const c = await createGift();
    const gifts = await giftService.getAllGifts();
    expect(gifts.map((g) => g.id)).toEqual([a.id, b.id, c.id].sort((x, y) => x - y));
  });
});

describe('giftService.getGiftById', () => {
  test('возвращает подарок по существующему id', async () => {
    const gift = await createGift({ title: 'Мишка' });
    const found = await giftService.getGiftById(gift.id);
    expect(found.title).toBe('Мишка');
  });

  test('возвращает null при несуществующем id', async () => {
    expect(await giftService.getGiftById(99999)).toBeNull();
  });
});

describe('giftService.createGift', () => {
  test('создаёт подарок с переданными полями и stock=10 по умолчанию', async () => {
    const gift = await giftService.createGift({ title: 'Санки', description: 'Деревянные', priceInPoints: 70 });
    expect(gift.title).toBe('Санки');
    expect(gift.description).toBe('Деревянные');
    expect(gift.priceInPoints).toBe(70);
    expect(gift.stock).toBe(10);
  });

  test("устанавливает imageUrl = '/images/default-gift.png', если поле не передано", async () => {
    const gift = await giftService.createGift({ title: 'Санки', priceInPoints: 70 });
    expect(gift.imageUrl).toBe('/images/default-gift.png');
  });

  test("выбрасывает 'Missing fields' без title или priceInPoints", async () => {
    await expect(giftService.createGift({ priceInPoints: 10 })).rejects.toThrow('Missing fields');
    await expect(giftService.createGift({ title: 'Без цены' })).rejects.toThrow('Missing fields');
  });

  test("выбрасывает 'Price cannot be negative' при отрицательной цене", async () => {
    await expect(giftService.createGift({ title: 'X', priceInPoints: -5 })).rejects.toThrow('Price cannot be negative');
  });
});

describe('giftService.updateGift', () => {
  test('обновляет title, description, priceInPoints', async () => {
    const gift = await createGift();
    await giftService.updateGift(gift.id, { title: 'Новое', description: 'Описание', priceInPoints: 123 });
    const fresh = await Gift.findByPk(gift.id);
    expect(fresh.title).toBe('Новое');
    expect(fresh.description).toBe('Описание');
    expect(fresh.priceInPoints).toBe(123);
  });

  test("выбрасывает 'Gift not found' при несуществующем id", async () => {
    await expect(giftService.updateGift(99999, { title: 'X' })).rejects.toThrow('Gift not found');
  });
});

describe('giftService.deleteGift', () => {
  test('удаляет подарок из БД', async () => {
    const gift = await createGift();
    await giftService.deleteGift(gift.id);
    expect(await Gift.findByPk(gift.id)).toBeNull();
  });

  test("выбрасывает 'Gift not found' при несуществующем id", async () => {
    await expect(giftService.deleteGift(99999)).rejects.toThrow('Gift not found');
  });
});
