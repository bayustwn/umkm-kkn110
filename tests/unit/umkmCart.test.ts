import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  CART_SCHEMA_VERSION,
  MAX_CART_QUANTITY,
  buildCartCheckoutMessage,
  createCartItem,
  getCartStorageKey,
  parseUmkmCartPayload,
  readUmkmCart,
  reconcileCartItems,
  writeUmkmCart,
  type UmkmCartItem,
} from '@/utils/umkmCart';
import type { UmkmProduct } from '@/types';

const product = (overrides: Partial<UmkmProduct> = {}): UmkmProduct => ({
  id: 'p1',
  name: 'Produk Satu',
  description: '',
  price: 10000,
  image: 'https://images.pexels.com/photos/1/a.jpeg?w=1200&h=800',
  ...overrides,
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('parseUmkmCartPayload', () => {
  it('returns an empty list for null/empty/corrupt payloads', () => {
    expect(parseUmkmCartPayload(null)).toEqual([]);
    expect(parseUmkmCartPayload('')).toEqual([]);
    expect(parseUmkmCartPayload('{not-json')).toEqual([]);
    expect(parseUmkmCartPayload('"text"')).toEqual([]);
    expect(parseUmkmCartPayload('{"version":2,"items":"nope"}')).toEqual([]);
  });

  it('migrates legacy v1 array payloads', () => {
    const raw = JSON.stringify([
      { productId: 'p1', name: ' Produk Satu ', price: 10000, image: 'img.jpg', quantity: 2 },
      { productId: 'p2', name: 'Produk Dua', price: 5000, image: null, quantity: 1 },
    ]);
    expect(parseUmkmCartPayload(raw)).toEqual([
      { productId: 'p1', name: 'Produk Satu', price: 10000, image: 'img.jpg', quantity: 2 },
      { productId: 'p2', name: 'Produk Dua', price: 5000, image: null, quantity: 1 },
    ]);
  });

  it('reads versioned v2 payloads', () => {
    const items = [
      { productId: 'p1', name: 'Produk Satu', price: 10000, image: null, quantity: 3 },
    ];
    const raw = JSON.stringify({ version: CART_SCHEMA_VERSION, items });
    expect(parseUmkmCartPayload(raw)).toEqual(items);
  });

  it('normalizes invalid fields and drops unusable entries', () => {
    const raw = JSON.stringify([
      null,
      'string',
      { productId: '', name: 'x', price: 1000, quantity: 1 },
      { productId: 'a', name: '', price: 1000, quantity: 1 },
      { productId: 'b', name: 'B', price: -1, quantity: 1 },
      { productId: 'c', name: 'C', price: '1000', quantity: 1 },
      { productId: 'd', name: 'D', price: 1000, quantity: 0 },
      { productId: 'e', name: 'E', price: 0, quantity: 2.9 },
      { productId: 'f', name: 'F', price: 2500, image: '', quantity: 5 },
      { productId: 'g', name: 'G', price: 2500, image: 123, quantity: 1.2 },
    ]);
    expect(parseUmkmCartPayload(raw)).toEqual([
      { productId: 'e', name: 'E', price: 0, image: null, quantity: 2 },
      { productId: 'f', name: 'F', price: 2500, image: null, quantity: 5 },
      { productId: 'g', name: 'G', price: 2500, image: null, quantity: 1 },
    ]);
  });

  it('merges duplicate productIds and caps quantity at MAX_CART_QUANTITY', () => {
    const raw = JSON.stringify([
      { productId: 'p1', name: 'A', price: 1000, quantity: 60 },
      { productId: 'p1', name: 'B', price: 2000, quantity: 70 },
      { productId: 'p2', name: 'C', price: 3000, quantity: 120 },
    ]);
    expect(parseUmkmCartPayload(raw)).toEqual([
      { productId: 'p1', name: 'A', price: 1000, image: null, quantity: MAX_CART_QUANTITY },
      { productId: 'p2', name: 'C', price: 3000, image: null, quantity: MAX_CART_QUANTITY },
    ]);
  });
});

describe('readUmkmCart / writeUmkmCart', () => {
  function createStorageMock(initial: Record<string, string> = {}) {
    const store = new Map(Object.entries(initial));
    return {
      store,
      localStorage: {
        getItem: (key: string) => store.get(key) ?? null,
        setItem: (key: string, value: string) => void store.set(key, value),
        removeItem: (key: string) => void store.delete(key),
      },
    };
  }

  it('writes a versioned payload and removes the key for empty carts', () => {
    const { store, localStorage } = createStorageMock();
    vi.stubGlobal('window', { localStorage });
    const items: UmkmCartItem[] = [
      { productId: 'p1', name: 'Produk', price: 10000, image: null, quantity: 2 },
    ];

    writeUmkmCart('u1', items);
    expect(JSON.parse(store.get(getCartStorageKey('u1'))!)).toEqual({
      version: CART_SCHEMA_VERSION,
      items,
    });
    expect(readUmkmCart('u1')).toEqual(items);

    writeUmkmCart('u1', []);
    expect(store.has(getCartStorageKey('u1'))).toBe(false);
  });

  it('reads legacy array payloads from storage', () => {
    const legacy = [{ productId: 'p1', name: 'Lama', price: 5000, image: null, quantity: 1 }];
    const { localStorage } = createStorageMock({
      [getCartStorageKey('u1')]: JSON.stringify(legacy),
    });
    vi.stubGlobal('window', { localStorage });
    expect(readUmkmCart('u1')).toEqual(legacy);
  });

  it('ignores storage failures', () => {
    vi.stubGlobal('window', {
      localStorage: {
        getItem: () => {
          throw new Error('blocked');
        },
        setItem: () => {
          throw new Error('quota');
        },
        removeItem: () => {
          throw new Error('blocked');
        },
      },
    });
    expect(readUmkmCart('u1')).toEqual([]);
    expect(() =>
      writeUmkmCart('u1', [
        { productId: 'p1', name: 'Produk', price: 1000, image: null, quantity: 1 },
      ]),
    ).not.toThrow();
  });

  it('returns an empty list without an umkmId or window', () => {
    expect(readUmkmCart('')).toEqual([]);
    expect(parseUmkmCartPayload(null)).toEqual([]);
  });
});

describe('createCartItem', () => {
  it('snapshots product fields and normalizes invalid prices', () => {
    expect(createCartItem(product())).toEqual({
      productId: 'p1',
      name: 'Produk Satu',
      price: 10000,
      image: 'https://images.pexels.com/photos/1/a.jpeg?w=1200&h=800',
      quantity: 1,
    });
    expect(createCartItem(product({ price: Number.NaN, image: undefined }))).toMatchObject({
      price: 0,
      image: null,
    });
  });
});

describe('reconcileCartItems', () => {
  const items: UmkmCartItem[] = [
    { productId: 'p1', name: 'Old', price: 1, image: null, quantity: 3 },
    { productId: 'gone', name: 'Gone', price: 5000, image: null, quantity: 1 },
    { productId: 'p2', name: 'Same', price: 2000, image: 'same.jpg', quantity: 2 },
  ];

  it('returns the same reference when there are no changes or no items', () => {
    const stable: UmkmCartItem[] = [
      { productId: 'p2', name: 'Same', price: 2000, image: 'same.jpg', quantity: 2 },
    ];
    expect(reconcileCartItems([], [])).toEqual([]);
    expect(
      reconcileCartItems(stable, [product({ id: 'p2', name: 'Same', price: 2000, image: 'same.jpg' })]),
    ).toBe(stable);
  });

  it('drops removed products and refreshes changed snapshots', () => {
    const next = reconcileCartItems(items, [
      product({ id: 'p1', name: 'New', price: 15000, image: 'new.jpg' }),
      product({ id: 'p2', name: 'Same', price: 2000, image: 'same.jpg' }),
    ]);
    expect(next).toEqual([
      { productId: 'p1', name: 'New', price: 15000, image: 'new.jpg', quantity: 3 },
      { productId: 'p2', name: 'Same', price: 2000, image: 'same.jpg', quantity: 2 },
    ]);
  });
});

describe('buildCartCheckoutMessage', () => {
  it('lists items as numbered quantities without prices', () => {
    const message = buildCartCheckoutMessage('Batik Ayu', [
      { productId: 'p1', name: 'Scrunchie', price: 10000, image: null, quantity: 2 },
      { productId: 'p2', name: 'Kemeja', price: 19000, image: null, quantity: 1 },
    ]);
    expect(message).toBe(
      [
        'Halo, saya ingin memesan produk dari Batik Ayu:',
        '',
        '1. Scrunchie 2x',
        '2. Kemeja 1x',
        '',
        'Mohon informasi ketersediaan dan cara pembayarannya. Terima kasih.',
      ].join('\n'),
    );
    expect(message).not.toContain('—');
    expect(message).not.toContain('Rp');
    expect(message).not.toContain('Total');
  });
});
