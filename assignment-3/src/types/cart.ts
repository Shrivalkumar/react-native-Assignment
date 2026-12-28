import type { Product } from './product';

// One row in the basket.
//   product.quantity → the PACKAGE size printed on the product ("500 ml", "Pack of 6").
//   count            → how many of those packages the shopper selected (1, 2, 3 …).
// They are deliberately different fields: a "Pack of 6" pen set added twice is
// count = 2 (12 pens), never quantity = "Pack of 12".
export type CartItem = {
  product: Product;
  count: number;
};
