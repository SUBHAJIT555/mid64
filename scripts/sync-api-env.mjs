// Creates public/api/.env (from .env.example) if missing, then fills the empty
// SITE_URL / MERCHANT_* / MAIL_* values from the root .env so brand details live in one place.
// Values you already typed in public/api/.env are never overwritten.
//   yarn api:env
import { existsSync, readFileSync, writeFileSync, copyFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const apiEnv = join(root, "public", "api", ".env");
const apiExample = join(root, "public", "api", ".env.example");

function parse(file) {
  const out = {};
  if (!existsSync(file)) return out;
  for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/);
    if (m) out[m[1]] = m[2].trim().replace(/^["']|["']$/g, "");
  }
  return out;
}

if (!existsSync(apiEnv)) {
  copyFileSync(apiExample, apiEnv);
  console.log("Created public/api/.env from .env.example");
}

const site = parse(join(root, ".env"));
const address = [site.NEXT_PUBLIC_ADDRESS_LINE1, site.NEXT_PUBLIC_ADDRESS_LINE2, site.NEXT_PUBLIC_ADDRESS_COUNTRY].filter(Boolean).join(", ");
const phone = (site.NEXT_PUBLIC_CONTACT_PHONE || "").replace(/\s+/g, " ");
const email = site.NEXT_PUBLIC_CONTACT_EMAIL || "";

const wanted = {
  SITE_URL: site.NEXT_PUBLIC_SITE_URL,
  MERCHANT_NAME: site.NEXT_PUBLIC_COMPANY_NAME || site.NEXT_PUBLIC_BRAND_NAME,
  MERCHANT_TAGLINE: site.NEXT_PUBLIC_TAGLINE,
  MERCHANT_EMAIL: email,
  MERCHANT_PHONE: phone,
  MERCHANT_ADDRESS: address,
  MAIL_FROM_NAME: site.NEXT_PUBLIC_BRAND_NAME,
};

const lines = readFileSync(apiEnv, "utf8").split(/\r?\n/);
const changed = [];
for (const [key, value] of Object.entries(wanted)) {
  if (!value) continue;
  const idx = lines.findIndex((l) => new RegExp(`^\\s*${key}\\s*=`).test(l));
  if (idx === -1) {
    lines.push(`${key}=${value}`);
    changed.push(key);
    continue;
  }
  const current = lines[idx].split("=").slice(1).join("=").trim();
  // Fill only blanks and the example placeholder
  if (current === "" || current === "https://yourdomain.com") {
    lines[idx] = `${key}=${value}`;
    changed.push(key);
  }
}
writeFileSync(apiEnv, lines.join("\n"));
console.log(changed.length ? `public/api/.env updated: ${changed.join(", ")}` : "public/api/.env already up to date");
