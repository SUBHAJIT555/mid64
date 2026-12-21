// Browser helpers for the PHP payment API (public/api/mpurse.php).

export const ACTIVE_QR_KEY = "active_upi_qr";

export function upiIntent(qrData, intentUrl) {
  return (
    [intentUrl, qrData].find(
      (value) => typeof value === "string" && /^upi:/i.test(value.trim())
    ) || ""
  );
}

/** App-specific UPI links so a phone can open GPay / PhonePe / Paytm / BHIM with the same payment. */
export function upiAppLinks(intent) {
  const source = typeof intent === "string" ? intent.trim() : "";
  if (!source || !/^upi:/i.test(source)) return [];
  const query = source.includes("?") ? source.slice(source.indexOf("?") + 1) : "";
  if (!query) return [{ id: "upi", label: "Pay with UPI", href: source }];
  return [
    { id: "gpay", label: "GPay", href: `tez://upi/pay?${query}` },
    { id: "phonepe", label: "PhonePe", href: `phonepe://pay?${query}` },
    { id: "paytm", label: "Paytm", href: `paytmmp://pay?${query}` },
    { id: "bhim", label: "BHIM / other", href: `upi://pay?${query}` },
  ];
}

export function resolveUpiIntent(data) {
  const direct = upiIntent(data?.qr_data, data?.intent_url);
  if (direct) return direct;
  const pa = typeof data?.payee_vpa === "string" ? data.payee_vpa.trim() : "";
  const am = data?.amount != null ? String(data.amount) : "";
  if (!pa || !am) return "";
  const q = new URLSearchParams({
    pa,
    pn: data.payee_name || "",
    am,
    cu: "INR",
    tr: data.order_id || "",
  });
  return `upi://pay?${q}`;
}

export function qrImageSrc(qrData, intentUrl) {
  const upi = upiIntent(qrData, intentUrl);
  if (upi) {
    return `https://api.qrserver.com/v1/create-qr-code/?size=280x280&ecc=M&data=${encodeURIComponent(
      upi
    )}`;
  }
  if (typeof qrData !== "string" || qrData === "") return "";
  if (qrData.startsWith("data:image/")) return qrData;
  if (/^[A-Za-z0-9+/=\s]+$/.test(qrData))
    return `data:image/png;base64,${qrData.replace(/\s/g, "")}`;
  return "";
}

async function postJson(url, body, failMessage) {
  let res;
  try {
    res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error("Network error. Please check your connection and try again.");
  }
  const raw = await res.text();
  let data = null;
  try {
    data = raw ? JSON.parse(raw) : null;
  } catch {
    throw new Error(failMessage);
  }
  return { res, data };
}

export function postPayment(body) {
  return postJson(
    "/api/mpurse.php",
    body,
    "We couldn't reach the payment service. Please try again."
  );
}

export function postContact(body) {
  return postJson(
    "/api/contact.php",
    body,
    "We couldn't reach the mail service. Please try again."
  );
}

export const INDIAN_STATES = [
  "Andaman and Nicobar Islands",
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chandigarh",
  "Chhattisgarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jammu and Kashmir",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Ladakh",
  "Lakshadweep",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Puducherry",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
];

/** Same rules as the server (api/mpurse.php collectCustomer). */
export function validateCheckout(values) {
  const v = {
    name: String(values.name ?? "").trim().replace(/\s+/g, " "),
    email: String(values.email ?? "").trim().toLowerCase(),
    mobile: String(values.mobile ?? "").replace(/[\s-]/g, ""),
    line: String(values.line ?? "").trim().replace(/\s+/g, " "),
    city: String(values.city ?? "").trim().replace(/\s+/g, " "),
    state: String(values.state ?? "").trim(),
    pin: String(values.pin ?? "").replace(/\s/g, ""),
    notes: String(values.notes ?? "").trim(),
  };
  const errors = {};
  if (v.name.length < 2) errors.name = "Enter your full name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email))
    errors.email = "Enter a valid email address.";
  const mobile = v.mobile.replace(/^(\+91|91|0)(?=\d{10}$)/, "");
  if (!/^[6-9]\d{9}$/.test(mobile)) errors.mobile = "Enter a valid 10-digit mobile number.";
  else v.mobile = mobile;
  if (v.line.length < 5) errors.line = "Enter your house / street address.";
  if (v.city.length < 2) errors.city = "Enter your city.";
  if (!v.state) errors.state = "Select your state.";
  if (!/^[1-9]\d{5}$/.test(v.pin)) errors.pin = "Enter a valid 6-digit PIN code.";
  return { values: v, errors, isValid: Object.keys(errors).length === 0 };
}
