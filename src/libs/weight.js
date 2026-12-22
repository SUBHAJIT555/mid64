import countDiscount from "./countDiscount";

// Products with sold: "weight" are priced per kg and bought by any weight.
// Keep these limits in sync with scripts/export-catalog.mjs (the server enforces them).
export const MIN_GRAMS = 250;
export const MAX_GRAMS = 50000;
export const STEP_GRAMS = 50;
export const DEFAULT_GRAMS = 1000;
export const WEIGHT_PRESETS = [250, 500, 1000, 2000, 5000];

export const isWeighed = (product) => product?.sold === "weight";

export const isValidGrams = (grams) =>
  Number.isInteger(grams) &&
  grams >= MIN_GRAMS &&
  grams <= MAX_GRAMS &&
  grams % STEP_GRAMS === 0;

// 250 -> "250 g", 1000 -> "1 kg", 1500 -> "1.5 kg", 12250 -> "12.25 kg"
export const formatWeight = (grams) => {
  const g = Number(grams) || 0;
  if (g < 1000) return `${g} g`;
  return `${parseFloat((g / 1000).toFixed(3))} kg`;
};

// Turns what the customer typed ("750" + "g", or "1.5" + "kg") into grams, or null.
export const parseWeight = (value, unit) => {
  const n = Number(String(value).trim());
  if (!String(value).trim() || !Number.isFinite(n) || n <= 0) return null;
  return Math.round(unit === "kg" ? n * 1000 : n);
};

// Why a typed weight is not accepted (empty string when it is fine).
export const weightProblem = (grams) => {
  if (grams === null) return "Enter a weight, for example 750 g or 1.5 kg.";
  if (grams < MIN_GRAMS) return `The smallest order is ${formatWeight(MIN_GRAMS)}.`;
  if (grams > MAX_GRAMS) return `The largest order is ${formatWeight(MAX_GRAMS)} per item.`;
  if (grams % STEP_GRAMS !== 0) return `Weights go up in steps of ${STEP_GRAMS} g.`;
  return "";
};

// Net price per kg (whole rupees) of a weight-based product.
export const netPerKg = (product) =>
  countDiscount(product?.price, product?.disc).netPrice;

// Price of ONE unit of a cart line, in whole rupees.
//  - by weight: net price per kg x grams, rounded to the nearest rupee (same maths as the PHP server)
//  - fixed pack: the net price
export const unitPrice = (item) => {
  const net = countDiscount(item?.price, item?.disc).netPrice;
  if (!isWeighed(item)) return net;
  const grams = isValidGrams(item?.grams) ? item.grams : DEFAULT_GRAMS;
  return Math.floor((net * grams + 500) / 1000);
};

// The same product at a different weight is a different cart line.
export const sameLine = (a, b) =>
  a?.id === b?.id &&
  a?.title === b?.title &&
  (isWeighed(a) ? a.grams || DEFAULT_GRAMS : 0) ===
    (isWeighed(b) ? b.grams || DEFAULT_GRAMS : 0);

// Gives a weight-based item a valid weight (1 kg unless it already has one).
export const withWeight = (item) =>
  isWeighed(item)
    ? { ...item, grams: isValidGrams(item.grams) ? item.grams : DEFAULT_GRAMS }
    : item;
