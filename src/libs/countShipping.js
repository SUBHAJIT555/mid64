export const FREE_SHIPPING_ABOVE = 999;
export const SHIPPING_CHARGE = 50;

// Flat Rs. 50 delivery charge, free for orders of Rs. 999 and above.
const countShipping = (subTotal) =>
  subTotal && subTotal < FREE_SHIPPING_ABOVE ? SHIPPING_CHARGE : 0;

export default countShipping;
