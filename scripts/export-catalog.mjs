// Writes public/api/catalog.json from public/fakedata/products.json so the PHP API can
// recalculate every order total on the server (prices never come from the browser).
// Runs automatically before `yarn build` and `yarn php:api`.
//
// Net price = MRP minus the product discount, exactly like src/libs/countDiscount.js.
// Delivery rules mirror src/libs/countShipping.js.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const products = JSON.parse(readFileSync(join(root, "public", "fakedata", "products.json"), "utf8"));

// Keep these two in sync with src/libs/countShipping.js
const FREE_SHIPPING_ABOVE = 999;
const SHIPPING_CHARGE = 50;

const fractional = [];
const catalog = {
  maxQty: 50,
  orderLimits: { min: 100, max: 100000 },
  shipping: { freeAbove: FREE_SHIPPING_ABOVE, charge: SHIPPING_CHARGE },
  promoCodes: {},
  products: products.map((p) => {
    const net = p.disc ? (p.price * (100 - p.disc)) / 100 : p.price;
    if (!Number.isInteger(net)) fractional.push(`${p.id} ${p.title} -> ${net}`);
    return { id: p.id, name: p.title, price: Math.round(net) };
  }),
};

writeFileSync(join(root, "public", "api", "catalog.json"), JSON.stringify(catalog));
console.log(`Wrote ${catalog.products.length} products to public/api/catalog.json`);
if (fractional.length) {
  console.warn("Warning: these products have a fractional net price (rounded for payment):\n  " + fractional.join("\n  "));
}
