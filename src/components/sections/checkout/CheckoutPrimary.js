"use client";
import CheckoutProduct from "@/components/shared/checkout/CheckoutProduct";
import Nodata from "@/components/shared/no-data/Nodata";
import countShipping from "@/libs/countShipping";
import countTotalPrice from "@/libs/countTotalPrice";
import getAllProducts from "@/libs/getAllProducts";
import modifyAmount from "@/libs/modifyAmount";
import {
  ACTIVE_QR_KEY,
  INDIAN_STATES,
  postPayment,
  qrImageSrc,
  resolveUpiIntent,
  validateCheckout,
} from "@/libs/payment";
import { isValidGrams, isWeighed, withWeight } from "@/libs/weight";
import { useCartContext } from "@/providers/CartContext";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";

const DETAILS_KEY = "checkout_details";
const EMPTY = {
  name: "",
  email: "",
  mobile: "",
  line: "",
  city: "",
  state: "",
  pin: "",
  notes: "",
};

const Field = ({ error, children }) => (
  <div className="checkout-field">
    {children}
    {error && <span className="checkout-field-error">{error}</span>}
  </div>
);

const CheckoutPrimary = () => {
  const allProducts = getAllProducts();
  const searchParams = useSearchParams();
  const { cartProducts: products } = useCartContext();

  // "Buy now" link (?id=&quantity=) or the whole cart
  const currentId = parseInt(searchParams.get("id"));
  const currentQuantity = Math.max(1, parseInt(searchParams.get("quantity")) || 1);
  const buyNow = currentId
    ? allProducts?.find(({ id }) => id === currentId)
    : null;
  const currentGrams = parseInt(searchParams.get("grams"));
  const lines = useMemo(
    () =>
      buyNow
        ? [
            withWeight({
              ...buyNow,
              quantity: currentQuantity,
              grams: isValidGrams(currentGrams) ? currentGrams : undefined,
            }),
          ]
        : products || [],
    [buyNow, currentQuantity, currentGrams, products]
  );

  const [values, setValues] = useState(EMPTY);
  const [touched, setTouched] = useState({});
  const [status, setStatus] = useState({ state: "idle", message: "" });
  const [quote, setQuote] = useState(null);
  const idem = useRef(null);

  useEffect(() => {
    idem.current = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
    try {
      const saved = JSON.parse(window.localStorage.getItem(DETAILS_KEY) || "null");
      if (saved && typeof saved === "object") setValues((v) => ({ ...v, ...saved, notes: "" }));
    } catch {
      /* ignore */
    }
  }, []);

  const rawItems = useMemo(
    () =>
      lines.map((line) =>
        isWeighed(line)
          ? { id: line.id, quantity: line.quantity, grams: line.grams }
          : { id: line.id, quantity: line.quantity }
      ),
    [lines]
  );

  // The server is the source of truth for prices and delivery.
  useEffect(() => {
    if (!rawItems.length) {
      setQuote(null);
      return;
    }
    let alive = true;
    postPayment({ action: "quote", items: rawItems })
      .then(({ data }) => alive && setQuote(data?.success ? data : null))
      .catch(() => alive && setQuote(null));
    return () => {
      alive = false;
    };
  }, [rawItems]);

  const localSubtotal = Math.round(countTotalPrice(lines));
  const localShipping = countShipping(localSubtotal);
  const subtotal = quote ? quote.subtotal : localSubtotal;
  const shipping = quote ? quote.shipping : localShipping;
  const payable = quote ? quote.payable : subtotal + shipping;
  const isProducts = lines.length > 0;

  const { errors } = validateCheckout(values);
  const shown = (name) => (touched[name] ? errors[name] : "");
  const set = (name) => (e) => {
    setValues((v) => ({ ...v, [name]: e.target.value }));
    if (status.state === "error") setStatus({ state: "idle", message: "" });
  };
  const blur = (name) => () => setTouched((t) => ({ ...t, [name]: true }));

  const busy = status.state === "loading";

  const submit = async (e) => {
    e.preventDefault();
    if (busy || !isProducts) return;
    const result = validateCheckout(values);
    if (!result.isValid) {
      setTouched(Object.fromEntries(Object.keys(EMPTY).map((k) => [k, true])));
      setStatus({ state: "error", message: "Please fill in the fields marked in red above." });
      const first = Object.keys(EMPTY).find((k) => result.errors[k]);
      const input = first && e.currentTarget.elements.namedItem(first);
      if (input) {
        input.scrollIntoView({ behavior: "smooth", block: "center" });
        input.focus({ preventScroll: true });
      }
      return;
    }
    const c = result.values;
    try {
      window.localStorage.setItem(DETAILS_KEY, JSON.stringify({ ...c, notes: "" }));
    } catch {
      /* ignore */
    }
    const customer = {
      name: c.name,
      email: c.email,
      mobile: c.mobile,
      address: `${c.line}, ${c.city}, ${c.state} - ${c.pin}`,
      notes: c.notes,
    };
    setStatus({ state: "loading", message: "" });
    try {
      const { res, data } = await postPayment({
        action: "create_session",
        payment_method: "upi",
        upi_mode: "QR",
        customer,
        items: rawItems,
        expectedPayable: String(payable), // the server recalculates and must agree
        idempotency_key: idem.current,
      });
      if (res.status === 409 && data?.quote) {
        setQuote(data.quote);
        setStatus({ state: "error", message: data.error });
        return;
      }
      if (!res.ok || !data?.success) {
        setStatus({
          state: "error",
          message: data?.error || "We couldn't place your order. Please try again.",
        });
        return;
      }
      const intentUrl = resolveUpiIntent(data);
      const qrImage = qrImageSrc(data?.qr_data, intentUrl || data?.intent_url);
      const amount = Number(data?.amount);
      if (!qrImage || amount !== payable) {
        setStatus({
          state: "error",
          message: "We couldn't start your payment. Please try again.",
        });
        return;
      }
      const minutes = Number(data.expiry_minutes) > 0 ? Number(data.expiry_minutes) : 10;
      try {
        window.sessionStorage.setItem(
          ACTIVE_QR_KEY,
          JSON.stringify({
            orderId: data.order_id,
            amount,
            qrImage,
            intentUrl,
            expiresAt: Date.now() + minutes * 60 * 1000,
          })
        );
      } catch {
        /* ignore */
      }
      window.location.assign(`/checkout/pay/?order_id=${encodeURIComponent(data.order_id)}`);
    } catch (err) {
      setStatus({
        state: "error",
        message:
          err instanceof Error
            ? err.message
            : "Network error. Please check your internet connection and try again.",
      });
    }
  };

  return (
    <div className="ltn__checkout-area mb-105">
      <div className="container">
        {!isProducts ? (
          <div className="row">
            <div className="col-lg-12">
              <Nodata text={"No Product!"} />
              <div className="text-center mt-30">
                <Link href="/shop" className="btn theme-btn-1 btn-effect-1 text-uppercase">
                  Continue shopping
                </Link>
              </div>
            </div>
          </div>
        ) : (
          <form onSubmit={submit} noValidate>
            <div className="row">
              <div className="col-lg-12">
                <div className="ltn__checkout-inner">
                  <div className="ltn__checkout-single-content">
                    <h4 className="title-2">Billing &amp; Delivery Details</h4>
                    <div className="ltn__checkout-single-content-info">
                      <div className="row">
                        <div className="col-md-6">
                          <Field error={shown("name")}>
                            <div className="input-item input-item-name ltn__custom-icon">
                              <input
                                type="text"
                                name="name"
                                autoComplete="name"
                                placeholder="Full name *"
                                value={values.name}
                                onChange={set("name")}
                                onBlur={blur("name")}
                              />
                            </div>
                          </Field>
                        </div>
                        <div className="col-md-6">
                          <Field error={shown("email")}>
                            <div className="input-item input-item-email ltn__custom-icon">
                              <input
                                type="email"
                                name="email"
                                autoComplete="email"
                                placeholder="Email address *"
                                value={values.email}
                                onChange={set("email")}
                                onBlur={blur("email")}
                              />
                            </div>
                          </Field>
                        </div>
                        <div className="col-md-6">
                          <Field error={shown("mobile")}>
                            <div className="input-item input-item-phone ltn__custom-icon">
                              <input
                                type="text"
                                name="mobile"
                                inputMode="numeric"
                                autoComplete="tel-national"
                                placeholder="Mobile number (10 digits) *"
                                value={values.mobile}
                                onChange={set("mobile")}
                                onBlur={blur("mobile")}
                              />
                            </div>
                          </Field>
                        </div>
                        <div className="col-md-6">
                          <Field error={shown("pin")}>
                            <div className="input-item">
                              <input
                                type="text"
                                name="pin"
                                inputMode="numeric"
                                maxLength={6}
                                autoComplete="postal-code"
                                placeholder="PIN code *"
                                value={values.pin}
                                onChange={set("pin")}
                                onBlur={blur("pin")}
                              />
                            </div>
                          </Field>
                        </div>
                        <div className="col-lg-12">
                          <Field error={shown("line")}>
                            <div className="input-item">
                              <input
                                type="text"
                                name="line"
                                autoComplete="street-address"
                                placeholder="House no., street, area / landmark *"
                                value={values.line}
                                onChange={set("line")}
                                onBlur={blur("line")}
                              />
                            </div>
                          </Field>
                        </div>
                        <div className="col-md-6">
                          <Field error={shown("city")}>
                            <div className="input-item">
                              <input
                                type="text"
                                name="city"
                                autoComplete="address-level2"
                                placeholder="Town / City *"
                                value={values.city}
                                onChange={set("city")}
                                onBlur={blur("city")}
                              />
                            </div>
                          </Field>
                        </div>
                        <div className="col-md-6">
                          <Field error={shown("state")}>
                            <div className="input-item">
                              <select
                                name="state"
                                className="checkout-select"
                                autoComplete="address-level1"
                                value={values.state}
                                onChange={set("state")}
                                onBlur={blur("state")}
                              >
                                <option value="">Select state *</option>
                                {INDIAN_STATES.map((s) => (
                                  <option key={s} value={s}>
                                    {s}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </Field>
                        </div>
                      </div>
                      <h6>Order Notes (optional)</h6>
                      <div className="input-item input-item-textarea ltn__custom-icon">
                        <textarea
                          name="notes"
                          maxLength={500}
                          placeholder="Notes about your order, e.g. special notes for delivery."
                          value={values.notes}
                          onChange={set("notes")}
                        ></textarea>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* payment methods */}
              <div className="col-lg-6">
                <div className="ltn__checkout-payment-method mt-50">
                  <h4 className="title-2">Payment Method</h4>
                  <div className="pay-options">
                    <label className="pay-option is-active">
                      <input type="radio" name="payment_method" value="upi" checked readOnly />
                      <span className="pay-option-body">
                        <strong>Pay online with UPI</strong>
                        <small>Scan a QR code or tap GPay, PhonePe, Paytm or BHIM. Your order is confirmed instantly.</small>
                      </span>
                    </label>
                  </div>

                  <div className="ltn__payment-note mt-30 mb-30">
                    <p>
                      Your personal data will be used to process your order, support your
                      experience throughout this website, and for other purposes described in
                      our <Link href="/privacy-policy">Privacy Policy</Link>. By placing your
                      order you agree to our{" "}
                      <Link href="/terms-and-conditions">Terms &amp; Conditions</Link> and{" "}
                      <Link href="/returns-and-claims">Returns &amp; Claims</Link> policy.
                    </p>
                  </div>
                  {status.state === "error" && (
                    <p className="checkout-alert" role="alert">
                      {status.message}
                    </p>
                  )}
                  <button
                    className="btn theme-btn-1 btn-effect-1 text-uppercase"
                    type="submit"
                    disabled={busy}
                  >
                    {busy ? "Please wait..." : `Pay ₹${modifyAmount(payable)} with UPI`}
                  </button>
                </div>
              </div>

              {/* order summary */}
              <div className="col-lg-6">
                <div className="shoping-cart-total mt-50">
                  <h4 className="title-2">Order Summary</h4>
                  <table className="table">
                    <tbody>
                      {lines.map((product, idx) => (
                        <CheckoutProduct key={idx} product={product} />
                      ))}
                      <tr>
                        <td>Subtotal</td>
                        <td>₹{modifyAmount(subtotal)}</td>
                      </tr>
                      <tr>
                        <td>Delivery Charges</td>
                        <td>{shipping ? `₹${modifyAmount(shipping)}` : "Free"}</td>
                      </tr>
                      <tr>
                        <td>
                          <strong>Order Total</strong>
                        </td>
                        <td>
                          <strong>₹{modifyAmount(payable)}</strong>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                  <p className="checkout-hint">
                    Free delivery on orders of ₹{modifyAmount(quote?.free_shipping_above || 999)} and above.
                  </p>
                </div>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default CheckoutPrimary;
