// Post-build clean-up for the static export in out/:
//  - ship api/.env with the build, so uploading out/ is the whole deploy; the
//    api/.htaccess beside it refuses to serve it (check /api/.env answers 403)
//  - never ship the example env or order data (api/data/*.json)
//  - make sure every page also exists as <page>/index.html
const fs = require("fs");
const path = require("path");

const outDir = path.join(__dirname, "..", "out");
if (!fs.existsSync(outDir)) process.exit(0);

const apiDir = path.join(outDir, "api");
if (fs.existsSync(apiDir)) {
  for (const name of fs.readdirSync(apiDir)) {
    if (name.startsWith(".env") && name !== ".env") {
      fs.unlinkSync(path.join(apiDir, name));
      console.log("Removed api/" + name + " from out/");
    }
  }
  const source = path.join(__dirname, "..", "public", "api", ".env");
  if (fs.existsSync(source)) {
    fs.copyFileSync(source, path.join(apiDir, ".env"));
    console.log("Copied api/.env into out/ (payment and mail settings)");
  } else {
    console.warn("WARNING: public/api/.env is missing, so payments will say the gateway is not configured");
  }
  if (!fs.existsSync(path.join(apiDir, ".htaccess"))) {
    console.warn("WARNING: out/api/.htaccess is missing, so api/.env is not protected");
  }
}

const apiData = path.join(outDir, "api", "data");
if (fs.existsSync(apiData)) {
  for (const name of fs.readdirSync(apiData)) {
    if (name.endsWith(".json")) {
      fs.unlinkSync(path.join(apiData, name));
      console.log("Removed api/data/" + name + " from out/");
    }
  }
}

for (const name of fs.readdirSync(outDir)) {
  if (!name.endsWith(".html") || name === "index.html" || name === "404.html") continue;
  const base = name.slice(0, -5);
  const folder = path.join(outDir, base);
  if (!fs.existsSync(folder) || !fs.statSync(folder).isDirectory()) continue;
  fs.copyFileSync(path.join(outDir, name), path.join(folder, "index.html"));
  console.log("Wrote", path.join(base, "index.html"));
}
