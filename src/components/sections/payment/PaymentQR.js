"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import siteConfig from "@/config/site";
import modifyAmount from "@/libs/modifyAmount";
import { ACTIVE_QR_KEY, postPayment, upiAppLinks } from "@/libs/payment";

const POLL_MS = 4000;
const APP_COLORS = { gpay: "#1a73e8", phonepe: "#5f259f", paytm: "#00baf2" };

const formatTime = (ms) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

const forget = () => {
  try {
    window.sessionStorage.removeItem(ACTIVE_QR_KEY);
  } catch {
    /* ignore */
  }
};

const isMobilePhone = () =>
  typeof navigator !== "undefined" &&
  /Android|iPhone|iPad|iPod|webOS|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);

/**
 * UPI QR payment screen (mPurse Direct UPI, QR mode). Shows the QR, polls the payment
 * status and opens the success / failed page when the payment ends.
 */
export default function PaymentQR({ payment }) {
  const [remaining, setRemaining] = useState(payment.expiresAt - Date.now());
  const [checking, setChecking] = useState(false);
  const [note, setNote] = useState("");
  const [onPhone, setOnPhone] = useState(false);
  const leaving = useRef(false);
  const apps = upiAppLinks(payment.intentUrl);

  useEffect(() => {
    setOnPhone(isMobilePhone());
  }, []);

  const finish = useCallback(
    (end) => {
      if (leaving.current) return;
      leaving.current = true;
      forget();
      const query = new URLSearchParams({ order_id: payment.orderId });
      if (end) query.set("reason", end);
      window.location.assign(end ? `/payment-failed/?${query}` : `/payment-success/?${query}`);
    },
    [payment.orderId]
  );

  const poll = useCallback(async () => {
    try {
      const { data } = await postPayment({ action: "status", order_id: payment.orderId });
      const status = String(data?.status || "pending").toLowerCase();
      if (status === "success") finish();
      if (status === "failed") finish("failed");
      return status;
    } catch {
      return "pending"; // network blip: keep waiting
    }
  }, [payment.orderId, finish]);

  useEffect(() => {
    const id = setInterval(poll, POLL_MS);
    return () => clearInterval(id);
  }, [poll]);

  useEffect(() => {
    const id = setInterval(() => {
      const left = payment.expiresAt - Date.now();
      setRemaining(left);
      if (left <= 0) finish("expired");
    }, 1000);
    return () => clearInterval(id);
  }, [payment.expiresAt, finish]);

  const checkNow = async () => {
    setChecking(true);
    setNote("");
    const status = await poll();
    setChecking(false);
    if (status === "pending")
      setNote("Payment not received yet. If you have paid, it can take a few seconds to show.");
  };

  const cancel = () => {
    if (
      window.confirm(
        "Stop this payment? If you have already paid, press Cancel on this message and wait a moment."
      )
    ) {
      finish("cancel");
    }
  };

  const fileExt = payment.qrImage.startsWith("data:image/svg") ? "svg" : "png";
  const lowTime = remaining < 60 * 1000;

  return (
    <div className="pay-card text-center">
      <p className="pay-brand">{siteConfig.brandName}</p>
      <h2 className="pay-title">Scan &amp; Pay with UPI</h2>
      <p className="pay-muted mb-0">Amount to pay</p>
      <p className="pay-amount">₹{modifyAmount(payment.amount)}</p>

      <div className="pay-qr">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={payment.qrImage} alt={`UPI QR code to pay ₹${modifyAmount(payment.amount)}`} />
      </div>

      <p className="pay-muted">
        {onPhone && apps.length
          ? "Tap your UPI app below, or scan this QR with another phone."
          : "Open any UPI app on your phone and scan this QR code."}
      </p>

      {onPhone && apps.length > 0 && (
        <div className="pay-apps">
          {apps.map((app) => (
            <a key={app.id} href={app.href} style={{ background: APP_COLORS[app.id] || "#111827" }}>
              {app.label}
            </a>
          ))}
        </div>
      )}

      <div className={`pay-timer${lowTime ? " is-low" : ""}`}>QR valid for {formatTime(remaining)}</div>
      <div className="pay-wait" role="status" aria-live="polite">
        <span className="pay-spinner" /> Waiting for payment...
      </div>

      <div className="pay-actions">
        <button type="button" className="btn theme-btn-1 btn-effect-1 text-uppercase" onClick={checkNow} disabled={checking}>
          {checking ? "Checking..." : "I have paid"}
        </button>
        <a className="btn btn-transparent btn-effect-3 text-uppercase" href={payment.qrImage} download={`QR-${payment.orderId}.${fileExt}`}>
          Save QR image
        </a>
      </div>
      {note && <p className="pay-muted mt-20">{note}</p>}

      <p className="pay-help">
        {onPhone && apps.length ? (
          <>
            <strong>Paying on this phone?</strong> Tap GPay, PhonePe, Paytm or BHIM. The amount is already
            filled. After you pay, return here and tap <em>I have paid</em>.
          </>
        ) : (
          <>
            <strong>Paying on this phone?</strong> Tap <em>Save QR image</em>, then open your UPI app, choose{" "}
            <em>Scan QR</em> and pick the saved image from your gallery.
          </>
        )}
      </p>
      <p className="pay-order-id">Order {payment.orderId}</p>
      <button type="button" className="pay-cancel" onClick={cancel}>
        Cancel payment
      </button>
    </div>
  );
}
