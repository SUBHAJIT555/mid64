const env = (value, fallback = "") =>
  typeof value === "string" && value.trim() ? value.trim() : fallback;

// NEXT_PUBLIC_* values are inlined at build time, so each key must be
// referenced literally (no dynamic process.env[key] lookups).
const brandName = env(process.env.NEXT_PUBLIC_BRAND_NAME, "Supreme Cart");
const domain = env(process.env.NEXT_PUBLIC_SITE_DOMAIN, "example.com");
const addressLine1 = env(process.env.NEXT_PUBLIC_ADDRESS_LINE1);
const addressLine2 = env(process.env.NEXT_PUBLIC_ADDRESS_LINE2);
const country = env(process.env.NEXT_PUBLIC_ADDRESS_COUNTRY, "India");
const phone = env(process.env.NEXT_PUBLIC_CONTACT_PHONE);
const phone2 = env(process.env.NEXT_PUBLIC_CONTACT_PHONE_2);
const fullAddress = [addressLine1, addressLine2, country]
  .filter(Boolean)
  .join(", ");

const toTel = (number) => number.replace(/[^\d+]/g, "");

const siteConfig = {
  brandName,
  companyName: env(process.env.NEXT_PUBLIC_COMPANY_NAME, brandName),
  tagline: env(
    process.env.NEXT_PUBLIC_TAGLINE,
    "Farm-fresh organic produce from Indian farms"
  ),
  description: env(
    process.env.NEXT_PUBLIC_SITE_DESCRIPTION,
    `${brandName} grows and sells certified organic fruits, vegetables, rice and pulses, delivered fresh across India.`
  ),
  domain,
  url: env(process.env.NEXT_PUBLIC_SITE_URL, `https://${domain}`).replace(
    /\/+$/,
    ""
  ),
  logoUrl: env(process.env.NEXT_PUBLIC_LOGO_URL),
  email: env(process.env.NEXT_PUBLIC_CONTACT_EMAIL, `hello@${domain}`),
  supportEmail: env(process.env.NEXT_PUBLIC_SUPPORT_EMAIL),
  phone,
  phoneHref: phone ? `tel:${toTel(phone)}` : "",
  phone2,
  phone2Href: phone2 ? `tel:${toTel(phone2)}` : "",
  gstNumber: env(process.env.NEXT_PUBLIC_GST_NUMBER),
  fssaiLicense: env(process.env.NEXT_PUBLIC_FSSAI_LICENSE),
  grievanceOfficer: env(process.env.NEXT_PUBLIC_GRIEVANCE_OFFICER, "Grievance Officer"),
  jurisdiction: env(
    process.env.NEXT_PUBLIC_JURISDICTION,
    "the city where our registered office is located"
  ),
  legalEffectiveDate: env(
    process.env.NEXT_PUBLIC_LEGAL_EFFECTIVE_DATE,
    "21 December 2026"
  ),
  businessHours: env(
    process.env.NEXT_PUBLIC_BUSINESS_HOURS,
    "Mon - Sat, 9:00 AM - 7:00 PM"
  ),
  address: {
    line1: addressLine1,
    line2: addressLine2,
    country,
    full: fullAddress,
  },
};

export default siteConfig;
