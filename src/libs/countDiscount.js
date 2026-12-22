// Net price is rounded to whole rupees, exactly like the server catalogue
// (scripts/export-catalog.mjs), so what the shop shows is what is charged.
const countDiscount = (price, disc) => {
  const discAmount = disc ? (price * disc) / 100 : null;
  const netPrice = disc ? Math.round((price * (100 - disc)) / 100) : price;
  return { netPrice, discAmount };
};

export default countDiscount;
