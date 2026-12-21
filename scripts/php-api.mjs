/**
 * Local dev only: runs the PHP API (public/api) so `yarn dev` can call it.
 * Finds PHP (XAMPP or the `php` on PATH) and turns on the extensions the payment
 * code needs (curl, openssl, mbstring), even when PHP has no php.ini.
 *   yarn php:api            (port from package.json)
 */
import { spawn, execSync } from "node:child_process";
import { existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const port = process.argv[2] || "8096";
const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

function findPhp() {
  if (process.env.PHP_BIN && existsSync(process.env.PHP_BIN)) return process.env.PHP_BIN;
  for (const p of ["C:/xampp/php/php.exe", "C:/php/php.exe", "C:/Program Files/php-8.3.11/php.exe"]) if (existsSync(p)) return p;
  try {
    const cmd = process.platform === "win32" ? "where php" : "command -v php";
    const found = execSync(cmd, { encoding: "utf8" }).split(/\r?\n/).find(Boolean);
    if (found) return found.trim();
  } catch {}
  console.error("PHP was not found. Install PHP (or XAMPP) or set PHP_BIN to php.exe.");
  process.exit(1);
}

const php = findPhp();
const extDir = join(dirname(php), "ext");
const args = [];
if (existsSync(extDir)) {
  const ext = process.platform === "win32" ? (n) => existsSync(join(extDir, `php_${n}.dll`)) : () => true;
  args.push("-d", `extension_dir=${extDir}`);
  // Only load what php.ini has not already loaded (XAMPP loads them, and a second load only prints warnings).
  let loaded = "";
  try {
    loaded = execSync(`"${php}" -m`, { encoding: "utf8" }).toLowerCase();
  } catch {}
  for (const n of ["curl", "openssl", "mbstring"])
    if (ext(n) && !new RegExp(`^${n}$`, "m").test(loaded)) args.push("-d", `extension=${n}`);
}
args.push("-S", `127.0.0.1:${port}`, "-t", join(root, "public", "api"));

console.log(`PHP API -> http://127.0.0.1:${port}  (${php})`);
console.log("Put your SMTP / mPurse keys in public/api/.env (copy from .env.example).");
spawn(php, args, { stdio: "inherit" }).on("exit", (code) => process.exit(code ?? 0));
