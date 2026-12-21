import { formatRupiah } from '@/utils/formatRupiah';
import type { UmkmProduct } from '@/types';

export const MAX_CART_QUANTITY = 99;
export const CART_SCHEMA_VERSION = 2;

export interface UmkmCartItem {
  productId: string;
  name: string;
  price: number;
  image: string | null;
  quantity: number;
}

interface UmkmCartStoragePayload {
  version: number;
  items: UmkmCartItem[];
}

const CART_KEY_PREFIX = 'umkm-cart:';

export function getCartStorageKey(umkmId: string): string {
  return `${CART_KEY_PREFIX}${umkmId}`;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function normalizeCartItem(value: unknown): UmkmCartItem | null {
  if (!isRecord(value)) return null;

  const productId = typeof value.productId === 'string' ? value.productId.trim() : '';
  const name = typeof value.name === 'string' ? value.name.trim() : '';
  const price =
    typeof value.price === 'number' && Number.isFinite(value.price) && value.price >= 0
      ? value.price
      : null;
  const image = typeof value.image === 'string' && value.image ? value.image : null;
  const rawQuantity =
    typeof value.quantity === 'number' && Number.isFinite(value.quantity)
      ? Math.floor(value.quantity)
      : 0;
  const quantity = Math.min(MAX_CART_QUANTITY, rawQuantity);

  if (!productId || !name || price === null || quantity < 1) return null;

  return { productId, name, price, image, quantity };
}

function normalizeCartItems(entries: unknown[]): UmkmCartItem[] {
  const items: UmkmCartItem[] = [];
  const indexById = new Map<string, number>();

  for (const entry of entries) {
    const item = normalizeCartItem(entry);
    if (!item) continue;

    const existingIndex = indexById.get(item.productId);
    if (existingIndex === undefined) {
      indexById.set(item.productId, items.length);
      items.push(item);
      continue;
    }

    const existing = items[existingIndex];
    const mergedQuantity = Math.min(MAX_CART_QUANTITY, existing.quantity + item.quantity);
    items[existingIndex] = { ...existing, quantity: mergedQuantity };
  }

  return items;
}

/**
 * Reads either the current `{ version, items }` payload or the legacy v1
 * array payload. Returns an empty list for corrupt data.
 */
export function parseUmkmCartPayload(raw: string | null): UmkmCartItem[] {
  if (!raw) return [];

  try {
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed)) return normalizeCartItems(parsed);
    if (isRecord(parsed) && Array.isArray(parsed.items)) {
      return normalizeCartItems(parsed.items);
    }
    return [];
  } catch {
    return [];
  }
}

export function readUmkmCart(umkmId: string): UmkmCartItem[] {
  if (!umkmId || typeof window === 'undefined') return [];

  try {
    return parseUmkmCartPayload(window.localStorage.getItem(getCartStorageKey(umkmId)));
  } catch {
    return [];
  }
}

function serializeUmkmCart(items: UmkmCartItem[]): string {
  const payload: UmkmCartStoragePayload = {
    version: CART_SCHEMA_VERSION,
    items,
  };
  return JSON.stringify(payload);
}

export function writeUmkmCart(umkmId: string, items: UmkmCartItem[]): void {
  if (!umkmId || typeof window === 'undefined') return;

  try {
    if (items.length === 0) {
      window.localStorage.removeItem(getCartStorageKey(umkmId));
      return;
    }
    window.localStorage.setItem(getCartStorageKey(umkmId), serializeUmkmCart(items));
  } catch {
    // Abaikan error storage (mode privat, kuota penuh, dsb).
  }
}

export function createCartItem(product: UmkmProduct): UmkmCartItem {
  const price = Number(product.price);
  return {
    productId: product.id,
    name: product.name,
    price: Number.isFinite(price) && price >= 0 ? price : 0,
    image: product.image ?? null,
    quantity: 1,
  };
}

/**
 * Drops items whose product no longer exists in the latest API response and
 * refreshes name/price/image snapshots for products that still exist.
 * Returns the original array when nothing changed.
 */
export function reconcileCartItems(
  items: UmkmCartItem[],
  products: UmkmProduct[],
): UmkmCartItem[] {
  if (items.length === 0) return items;

  const productById = new Map(products.map((product) => [product.id, product]));
  let changed = false;
  const next: UmkmCartItem[] = [];

  for (const item of items) {
    const product = productById.get(item.productId);
    if (!product) {
      changed = true;
      continue;
    }

    const snapshot = createCartItem(product);
    if (
      snapshot.name === item.name &&
      snapshot.price === item.price &&
      snapshot.image === item.image
    ) {
      next.push(item);
      continue;
    }

    changed = true;
    next.push({
      ...item,
      name: snapshot.name,
      price: snapshot.price,
      image: snapshot.image,
    });
  }

  return changed ? next : items;
}

export function buildCartCheckoutMessage(
  umkmName: string,
  items: UmkmCartItem[],
  totalPrice: number,
): string {
  const lines = items.map(
    (item, index) =>
      `${index + 1}. ${item.name} x${item.quantity} — ${formatRupiah(item.price * item.quantity)}`,
  );

  return [
    `Halo, saya ingin memesan produk dari ${umkmName}:`,
    '',
    ...lines,
    '',
    `Total: ${formatRupiah(totalPrice)}`,
    '',
    'Mohon informasi ketersediaan dan cara pembayarannya. Terima kasih.',
  ].join('\n');
}
