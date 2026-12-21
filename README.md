# Organic store (Next.js static export + PHP mail/payment API)

The site is a static export (`output: "export"`) that you upload to cPanel `public_html`.
Mail and payments run in PHP files under `public/api/` (copied to `out/api/` on build).

## Where things are configured

| What | File | Notes |
| --- | --- | --- |
| Brand, address, phone, domain, legal details shown on the site | `.env` (`NEXT_PUBLIC_*`) | Rebuild after changing |
| SMTP, order/contact emails, COD, mPurse keys | `public/api/.env` | Never committed, never shipped in `out/` |
| Product prices | `public/fakedata/products.json` | `yarn catalog` copies them to `public/api/catalog.json` so the server prices every order itself |
| Delivery charge / free-delivery limit | `src/libs/countShipping.js` **and** `scripts/export-catalog.mjs` | Keep both in sync |

`yarn api:env` creates `public/api/.env` from `.env.example` and fills `SITE_URL`, `MERCHANT_*` and
`MAIL_FROM_NAME` from the root `.env`. Anything already typed into `public/api/.env` is kept.

## Local development

```bash
yarn dev          # site on http://localhost:3000
yarn php:api      # second terminal: PHP API on 127.0.0.1:8096 (needs PHP with curl, openssl, mbstring)
```

`next dev` forwards `/api/mpurse.php`, `/api/mpurse-webhook.php` and `/api/contact.php` to the PHP server.

## Go-live checklist (when domain / merchant details are ready)

1. Root `.env`: set `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_SITE_DOMAIN`, brand, address, phone, GST / FSSAI, grievance officer.
2. `public/api/.env`:
   - `SMTP_HOST`, `SMTP_USER`, `SMTP_PASS`, `SMTP_PORT`, `MAIL_FROM`, `MAIL_TO` / `ORDER_NOTIFY_EMAIL` / `CONTACT_NOTIFY_EMAIL`
   - `MPURSE_MID`, `MPURSE_PASS_KEY`, `MPURSE_AES_KEY`, `MPURSE_CLIENT_ID`, `MPURSE_CLIENT_SECRET` (optional `MPURSE_PAYEE_VPA`)
3. In the mPurse merchant portal set the webhook to `https://<domain>/api/mpurse-webhook.php`.
4. `yarn build` (writes `out/`), upload the contents of `out/` to `public_html/`.
5. Upload `public/api/.env` to `public_html/api/.env` (the build intentionally leaves it out of `out/`).
6. Make sure `public_html/api/data/` is writable by PHP (755): orders are stored there as JSON.

Payment flow: checkout -> `api/mpurse.php` (`quote`, `create_session` or `place_cod`) -> `/checkout/pay/` (UPI QR,
polls `status`) -> `/payment-success/` or `/payment-failed/`. The server recalculates every total from `catalog.json`;
prices sent by the browser are never trusted.
