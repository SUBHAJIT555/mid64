"use client";

import { useEffect } from "react";
import Link from "next/link";
import modifyAmount from "@/libs/modifyAmount";
import { usePaymentResult } from "@/libs/usePaymentResult";

const copy = {
  failed: {
    title: "Payment failed",
    text: "Your payment could not be completed. Your cart has been kept, so you can try again.",
  },
  cancelled: {
    title: "Payment cancelled",
    text: "You cancelled the payment. Your cart has been kept, so you can complete your order whenever you are ready.",
  },
  expired: {
    title: "QR code expired",
    text: "The payment QR is no longer valid and no payment was received. Your cart has been kept. Try again to get a new QR.",
  },
  pending: {
    title: "Payment is being processed",
    text: "We have not received a final confirmation yet. If money was debited, please wait a moment and check the status again before paying a second time.",
  },
  error: {
    title: "We couldn't confirm your payment",
    text: "Something went wrong while checking your payment. If money was debited, please contact us with your Order ID before paying a second time.",
  },
};

export default function PaymentFailedView() {
  const { ready, result, orderId, reason } = usePaymentResult();

  // A late-confirmed payment goes to the success page.
  useEffect(() => {
    if (ready && result?.status === "success") {
      window.location.replace(`/payment-success/?order_id=${encodeURIComponent(orderId)}`);
    }
  }, [ready, result, orderId]);

  if (!ready || result?.status === "success") {
    return (
      <div className="pay-card text-center">
        <span className="pay-spinner" /> Checking your payment...
      </div>
    );
  }

  const key =
    result?.status === "pending"
      ? "pending"
      : reason === "cancel"
      ? "cancelled"
      : reason === "expired"
      ? "expired"
      : result
      ? "failed"
      : "error";
  const view = copy[key];

  return (
    <div className="pay-card text-center">
      <span className="pay-icon is-bad">&times;</span>
      <h2 className="pay-title">{view.title}</h2>
      <p className="pay-muted">{view.text}</p>
      {result && (
        <dl className="pay-details">
          <div>
            <dt>Order ID</dt>
            <dd className="pay-mono">{result.orderId}</dd>
          </div>
          {result.amount != null && (
            <div>
              <dt>Amount</dt>
              <dd className="pay-strong">₹{modifyAmount(result.amount)}</dd>
            </div>
          )}
        </dl>
      )}
      <div className="pay-actions">
        <Link href="/checkout" className="btn theme-btn-1 btn-effect-1 text-uppercase">
          Try again
        </Link>
        <Link href="/contact" className="btn btn-transparent btn-effect-3 text-uppercase">
          Contact us
        </Link>
      </div>
    </div>
  );
}
