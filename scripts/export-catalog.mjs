// Writes public/api/catalog.json from public/fakedata/products.json so the PHP API can
// recalculate every order total on the server (prices never come from the browser).
// Runs automatically before `yarn build` and `yarn php:api`.
//
// Net price = MRP minus the product discount, rounded to whole rupees, exactly like
// src/libs/countDiscount.js.
// Delivery rules mirror src/libs/countShipping.js.
//
// Products with sold: "weight" are priced per kg: "price" in the catalogue is the net price
// of 1 kg and the PHP side prices the weight the customer chose (grams) from it.
// Weight limits mirror src/libs/weight.js.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const products = JSON.parse(readFileSync(join(root, "public", "fakedata", "products.json"), "utf8"));

// Keep these two in sync with src/libs/countShipping.js
const FREE_SHIPPING_ABOVE = 999;
const SHIPPING_CHARGE = 50;
const WEIGHT = { min: 250, max: 50000, step: 50 };

const catalog = {
  maxQty: 50,
  orderLimits: { min: 100, max: 100000 },
  weight: WEIGHT,
  shipping: { freeAbove: FREE_SHIPPING_ABOVE, charge: SHIPPING_CHARGE },
  promoCodes: {},
  products: products.map((p) => {
    const net = p.disc ? (p.price * (100 - p.disc)) / 100 : p.price;
    const item = { id: p.id, name: p.title, price: Math.round(net) };
    if (p.sold === "weight") item.weighed = true;
    return item;
  }),
};

writeFileSync(join(root, "public", "api", "catalog.json"), JSON.stringify(catalog));
console.log(`Wrote ${catalog.products.length} products to public/api/catalog.json`);
