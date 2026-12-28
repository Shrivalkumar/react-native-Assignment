import { createContext, useContext, useState, type ReactNode } from 'react';

import type { CartItem } from '@/types/cart';
import type { Product } from '@/types/product';

import { addItem, countOf, decrementItem } from './cartUpdates';

type CartContextValue = {
  cartItems: CartItem[];
  addToCart: (product: Product) => void;
  decrementQuantity: (productId: string) => void;
  getProductCount: (productId: string) => number;
  // A11 temporary testing aid: total units, shown on screen until the floating bar (A13).
  cartCount: number;
};

// undefined (not a fake default) so using the hook outside the provider fails loudly.
const CartContext = createContext<CartContextValue | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  // The single source of truth for the basket. In memory only: a cold restart resets it.
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  const addToCart = (product: Product) => {
    // Functional update: always builds on the latest state, never a stale copy.
    setCartItems((prev) => addItem(prev, product));
  };

  const decrementQuantity = (productId: string) => {
    setCartItems((prev) => decrementItem(prev, productId));
  };

  const getProductCount = (productId: string) => countOf(cartItems, productId);

  const cartCount = cartItems.reduce((sum, item) => sum + item.count, 0);

  return (
    <CartContext.Provider value={{ cartItems, addToCart, decrementQuantity, getProductCount, cartCount }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used inside <CartProvider>. Wrap the root Stack in src/app/_layout.tsx.');
  }
  return context;
}
