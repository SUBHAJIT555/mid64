/** @type {import('next').NextConfig} */
// Static export for cPanel: `yarn build` writes plain HTML/JS to out/ (upload it to public_html).
// Payments and mail run in public/api/*.php (copied into out/api/).
const isDev = process.env.NODE_ENV === "development";
const phpApi = process.env.PHP_API_URL || "http://127.0.0.1:8096";

const nextConfig = {
    output: "export",
    // Dev uses its own cache folder so `yarn build` never breaks a running `yarn dev`.
    distDir: process.env.NEXT_DIST_DIR || (isDev ? ".next-dev" : ".next"),
    trailingSlash: true,
    reactStrictMode: false,
    poweredByHeader: false,
    images: { unoptimized: true },
};

if (isDev) {
    // `yarn php:api` serves the PHP files; the browser keeps calling /api/*.php on port 3000.
    nextConfig.rewrites = async () => ({
        beforeFiles: ["mpurse", "mpurse-webhook", "contact"].map((name) => ({
            source: `/api/${name}.php`,
            destination: `${phpApi}/${name}.php`,
        })),
        afterFiles: [],
        fallback: [],
    });
}

export default nextConfig;
