// "₹130.00": always two decimal places for money shown in the cart.
export const formatRupees = (amount: number): string => `₹${amount.toFixed(2)}`;
