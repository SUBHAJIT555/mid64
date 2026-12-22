import { unitPrice } from "./weight";

const countTotalPrice = (items) => {
  // calculate total price (each line = price of its weight/pack x quantity)
  if (!items?.length) return 0;
  return items.reduce((total, item) => total + (item.quantity || 0) * unitPrice(item), 0);
};
export default countTotalPrice;
