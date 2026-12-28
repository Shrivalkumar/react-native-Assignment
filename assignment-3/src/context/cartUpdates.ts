import type { CartItem } from '../types/cart';
import type { Product } from '../types/product';

// Pure, immutable cart updates. Each function receives the previous array and returns a
// NEW array (or the same reference when nothing changes); it never edits an existing
// row object. CartContext calls them inside functional setCartItems(prev => ...) updates.
// Identity is always the normalized product.id (string), never the display name.

export function addItem(items: CartItem[], product: Product): CartItem[] {
  const existing = items.find((item) => item.product.id === product.id);

  if (!existing) {
    // First add: append a new row.
    return [...items, { product, count: 1 }];
  }

  // Repeated add: replace only that row with a copy whose count is one higher.
  return items.map((item) =>
    item.product.id === product.id ? { ...item, count: item.count + 1 } : item
  );
}

export function countOf(items: CartItem[], productId: string): number {
  return items.find((item) => item.product.id === productId)?.count ?? 0;
}

export function decrementItem(items: CartItem[], productId: string): CartItem[] {
  const existing = items.find((item) => item.product.id === productId);

  // Unknown id: a no-op. Return the same array so React can skip the re-render.
  if (!existing) return items;

  // Last unit: filter the row out. We never keep an invisible count-0 row.
  if (existing.count <= 1) {
    return items.filter((item) => item.product.id !== productId);
  }

  return items.map((item) =>
    item.product.id === productId ? { ...item, count: item.count - 1 } : item
  );
}

export function removeItem(items: CartItem[], productId: string): CartItem[] {
  // Unknown id: same array (no-op). Otherwise drop exactly that row, whatever its count.
  if (!items.some((item) => item.product.id === productId)) return items;
  return items.filter((item) => item.product.id !== productId);
}

export function clearItems(): CartItem[] {
  return [];
}

export type CartTotals = {
  totalItems: number; // units: two notebooks + one pen = 3
  totalAmount: number; // rupees
};

// Derived from the rows every time: never stored separately, so it can't disagree with the cart.
// Money is summed in whole paise to avoid floating-point drift (0.1 + 0.2 !== 0.3).
const linePaise = (item: CartItem) => Math.round(item.product.price * 100) * item.count;

// price × count for one row, in rupees.
export function lineTotal(item: CartItem): number {
  return linePaise(item) / 100;
}

export function cartTotals(items: CartItem[]): CartTotals {
  const totalItems = items.reduce((sum, item) => sum + item.count, 0);
  const totalPaise = items.reduce((sum, item) => sum + linePaise(item), 0);
  return { totalItems, totalAmount: totalPaise / 100 };
}
