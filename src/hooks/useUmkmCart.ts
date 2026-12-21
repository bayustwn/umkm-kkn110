import { useCallback, useEffect, useMemo, useState } from 'react';
import type { UmkmProduct } from '@/types';
import {
  MAX_CART_QUANTITY,
  createCartItem,
  getCartStorageKey,
  readUmkmCart,
  reconcileCartItems,
  writeUmkmCart,
  type UmkmCartItem,
} from '@/utils/umkmCart';

const EMPTY_ITEMS: UmkmCartItem[] = [];

interface CartState {
  umkmId: string | undefined;
  items: UmkmCartItem[];
}

function createInitialState(umkmId: string | undefined): CartState {
  return {
    umkmId,
    items: umkmId ? readUmkmCart(umkmId) : EMPTY_ITEMS,
  };
}

export default function useUmkmCart(umkmId: string | undefined, products: UmkmProduct[]) {
  const [state, setState] = useState<CartState>(() => createInitialState(umkmId));

  // Turunkan item aktif dari state atau storage saat UMKM berganti tanpa
  // memanggil setState di dalam render.
  const items =
    state.umkmId === umkmId
      ? state.items
      : umkmId
        ? readUmkmCart(umkmId)
        : EMPTY_ITEMS;

  // Sinkronkan state internal ketika UMKM berganti.
  useEffect(() => {
    if (state.umkmId !== umkmId) {
      setState(createInitialState(umkmId));
    }
  }, [umkmId, state.umkmId]);

  // Tulis payload versi terbaru (sekaligus memigrasikan data lama/rusak).
  useEffect(() => {
    if (!umkmId) return;
    writeUmkmCart(umkmId, items);
  }, [umkmId, items]);

  // Sinkronkan perubahan dari tab lain.
  useEffect(() => {
    if (!umkmId) return;
    const storageKey = getCartStorageKey(umkmId);
    const handleStorage = (event: StorageEvent) => {
      if (event.key !== null && event.key !== storageKey) return;
      setState({ umkmId, items: readUmkmCart(umkmId) });
    };

    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [umkmId]);

  // Selaraskan keranjang dengan katalog produk terbaru dari API: item yang
  // produknya sudah dihapus dibuang, metadata item lain diperbarui.
  useEffect(() => {
    if (!umkmId) return;
    setState((prev) => {
      const current = prev.umkmId === umkmId ? prev.items : readUmkmCart(umkmId);
      const nextItems = reconcileCartItems(current, products);
      if (prev.umkmId === umkmId && nextItems === prev.items) return prev;
      return { umkmId, items: nextItems };
    });
  }, [umkmId, products]);

  const updateItems = useCallback(
    (updater: (current: UmkmCartItem[]) => UmkmCartItem[]) => {
      setState((prev) => {
        const current = prev.umkmId === umkmId ? prev.items : readUmkmCart(umkmId ?? '');
        const nextItems = updater(current);
        if (prev.umkmId === umkmId && nextItems === prev.items) return prev;
        return { umkmId, items: nextItems };
      });
    },
    [umkmId],
  );

  const addItem = useCallback(
    (product: UmkmProduct) => {
      updateItems((prev) => {
        const existing = prev.find((item) => item.productId === product.id);
        const snapshot = createCartItem(product);

        if (existing) {
          if (existing.quantity >= MAX_CART_QUANTITY) return prev;
          return prev.map((item) =>
            item.productId === product.id
              ? { ...snapshot, quantity: item.quantity + 1 }
              : item,
          );
        }

        return [...prev, snapshot];
      });
    },
    [updateItems],
  );

  const increment = useCallback(
    (productId: string) => {
      updateItems((prev) => {
        let changed = false;
        const next = prev.map((item) => {
          if (item.productId !== productId || item.quantity >= MAX_CART_QUANTITY) return item;
          changed = true;
          return { ...item, quantity: item.quantity + 1 };
        });
        return changed ? next : prev;
      });
    },
    [updateItems],
  );

  const decrement = useCallback(
    (productId: string) => {
      updateItems((prev) => {
        const existing = prev.find((item) => item.productId === productId);
        if (!existing) return prev;
        if (existing.quantity <= 1) {
          return prev.filter((item) => item.productId !== productId);
        }
        return prev.map((item) =>
          item.productId === productId ? { ...item, quantity: item.quantity - 1 } : item,
        );
      });
    },
    [updateItems],
  );

  const removeItem = useCallback(
    (productId: string) => {
      updateItems((prev) => {
        const next = prev.filter((item) => item.productId !== productId);
        return next.length === prev.length ? prev : next;
      });
    },
    [updateItems],
  );

  const totalItems = useMemo(
    () => items.reduce((total, item) => total + item.quantity, 0),
    [items],
  );

  const totalPrice = useMemo(
    () => items.reduce((total, item) => total + item.price * item.quantity, 0),
    [items],
  );

  return {
    items,
    addItem,
    increment,
    decrement,
    removeItem,
    totalItems,
    totalPrice,
  };
}
