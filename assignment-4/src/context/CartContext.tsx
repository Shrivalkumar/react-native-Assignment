import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

import type { CartItem } from '@/types/cart';
import type { Product } from '@/types/product';
import { supabase } from '@utils/supabase';

import { addItem, cartTotals, clearItems, countOf, decrementItem, removeItem } from './cartUpdates';

type CartContextValue = {
  cartItems: CartItem[];
  addToCart: (product: Product) => void;
  decrementQuantity: (productId: string) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  getProductCount: (productId: string) => number;
  // Derived on every render from cartItems; there is no separate useState for totals.
  totalItems: number;
  totalAmount: number;
};

// undefined (not a fake default) so using the hook outside the provider fails loudly.
const CartContext = createContext<CartContextValue | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  // The single source of truth for the basket. In memory only: a cold restart resets it.
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  // Whenever the auth client reports a sign-out (logout button, expired refresh, another tab),
  // empty the in-memory basket so the next shopper never sees the previous one's selection.
  useEffect(() => {
    if (!supabase) return;
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') setCartItems(clearItems());
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const addToCart = (product: Product) => {
    // Functional update: always builds on the latest state, never a stale copy.
    setCartItems((prev) => addItem(prev, product));
  };

  const decrementQuantity = (productId: string) => {
    setCartItems((prev) => decrementItem(prev, productId));
  };

  const removeFromCart = (productId: string) => {
    setCartItems((prev) => removeItem(prev, productId));
  };

  const clearCart = () => {
    setCartItems(clearItems());
  };

  const getProductCount = (productId: string) => countOf(cartItems, productId);

  const { totalItems, totalAmount } = cartTotals(cartItems);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        decrementQuantity,
        removeFromCart,
        clearCart,
        getProductCount,
        totalItems,
        totalAmount,
      }}>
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
