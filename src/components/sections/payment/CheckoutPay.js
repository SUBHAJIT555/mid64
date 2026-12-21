"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import PaymentQR from "@/components/sections/payment/PaymentQR";
import { ACTIVE_QR_KEY, postPayment, qrImageSrc, resolveUpiIntent } from "@/libs/payment";

export default function CheckoutPay() {
  const params = useSearchParams();
  const orderId = params.get("order_id") || "";
  const [state, setState] = useState({ phase: "loading", payment: null, error: "" });

  useEffect(() => {
    if (!orderId) {
      setState({ phase: "missing", payment: null, error: "" });
      return;
    }
    let alive = true;
    (async () => {
      try {
        const saved = JSON.parse(window.sessionStorage.getItem(ACTIVE_QR_KEY) || "null");
        if (saved?.orderId === orderId && saved.expiresAt > Date.now() + 5000 && saved.intentUrl) {
          if (alive) setState({ phase: "pay", payment: saved, error: "" });
          return;
        }
      } catch {
        /* ignore */
      }

      const { data } = await postPayment({ action: "status", order_id: orderId });
      if (!alive) return;
      const status = String(data?.status || "pending").toLowerCase();
      if (status === "success") {
        window.location.replace(`/payment-success/?order_id=${encodeURIComponent(orderId)}`);
        return;
      }
      if (status === "failed") {
        window.location.replace(`/payment-failed/?order_id=${encodeURIComponent(orderId)}`);
        return;
      }
      const intentUrl = resolveUpiIntent(data);
      const qrImage = qrImageSrc(data?.qr_data, intentUrl || data?.intent_url);
      if (!data?.success || !qrImage) {
        setState({
          phase: "error",
          payment: null,
          error: data?.error || data?.message || "Payment details are not available.",
        });
        return;
      }
      const created = data.created_at ? Date.parse(data.created_at) : Date.now();
      const minutes = Number(data.expiry_minutes) > 0 ? Number(data.expiry_minutes) : 10;
      const payment = {
        orderId,
        amount: Number(data.amount),
        qrImage,
        intentUrl,
        expiresAt: (Number.isFinite(created) ? created : Date.now()) + minutes * 60 * 1000,
      };
      try {
        window.sessionStorage.setItem(ACTIVE_QR_KEY, JSON.stringify(payment));
      } catch {
        /* ignore */
      }
      setState({ phase: "pay", payment, error: "" });
    })().catch(() => {
      if (alive) {
        setState({
          phase: "error",
          payment: null,
          error: "Unable to load the payment. Please try again from checkout.",
        });
      }
    });
    return () => {
      alive = false;
    };
  }, [orderId]);

  if (state.phase === "pay" && state.payment) return <PaymentQR payment={state.payment} />;

  if (state.phase === "loading") {
    return (
      <div className="pay-card text-center">
        <span className="pay-spinner" /> Loading payment...
      </div>
    );
  }

  return (
    <div className="pay-card text-center">
      <h2 className="pay-title">{state.phase === "missing" ? "No order found" : "Unable to load payment"}</h2>
      <p className="pay-muted">{state.error || "Open checkout again to generate a new UPI QR code."}</p>
      <Link href="/checkout" className="btn theme-btn-1 btn-effect-1 text-uppercase">
        Back to checkout
      </Link>
    </div>
  );
}
