"use client";

import { useEffect } from "react";
import Link from "next/link";
import modifyAmount from "@/libs/modifyAmount";
import { usePaymentResult } from "@/libs/usePaymentResult";
import { useCartContext } from "@/providers/CartContext";

// Empties the cart once the server has confirmed the order.
function ClearCartOnSuccess({ orderId }) {
  const { clearCart } = useCartContext();
  useEffect(() => {
    if (orderId) clearCart();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderId]);
  return null;
}

export default function PaymentSuccessView() {
  const { ready, result } = usePaymentResult();

  if (!ready) {
    return (
      <div className="pay-card text-center">
        <span className="pay-spinner" /> Checking your order...
      </div>
    );
  }

  if (result?.status !== "success") {
    return (
      <div className="pay-card text-center">
        <span className="pay-icon is-warn">!</span>
        <h2 className="pay-title">No confirmed order found</h2>
        <p className="pay-muted">
          We couldn&apos;t find a confirmed order in this browser. If you completed a payment, please
          keep your payment reference and contact us.
        </p>
        <div className="pay-actions">
          <Link href="/" className="btn theme-btn-1 btn-effect-1 text-uppercase">
            Back to Home
          </Link>
          <Link href="/contact" className="btn btn-transparent btn-effect-3 text-uppercase">
            Contact us
          </Link>
        </div>
      </div>
    );
  }

  const cod = result.paidBy === "cod";
  const first = result.customerName ? result.customerName.split(" ")[0] : "";
  return (
    <div className="pay-card">
      <ClearCartOnSuccess orderId={result.orderId} />
      <div className="text-center">
        <span className="pay-icon is-ok">&#10003;</span>
        <h2 className="pay-title">{cod ? "Order placed successfully" : "Payment successful"}</h2>
        <p className="pay-muted">
          Thank you{first ? `, ${first}` : ""}!{" "}
          {cod
            ? "Please keep the amount ready to pay on delivery."
            : "We have received your payment and are preparing your order."}
          {result.receiptSent && result.customerEmail
            ? ` A confirmation has been sent to ${result.customerEmail}.`
            : ""}
        </p>
      </div>

      <dl className="pay-details">
        <div>
          <dt>Order ID</dt>
          <dd className="pay-mono">{result.orderId}</dd>
        </div>
        <div>
          <dt>{cod ? "Amount to pay on delivery" : "Amount paid by UPI"}</dt>
          <dd className="pay-strong">₹{modifyAmount(result.amount)}</dd>
        </div>
        {result.transactionId && (
          <div>
            <dt>Transaction ID</dt>
            <dd className="pay-mono">{result.transactionId}</dd>
          </div>
        )}
        {result.rrn && (
          <div>
            <dt>Bank reference (RRN)</dt>
            <dd className="pay-mono">{result.rrn}</dd>
          </div>
        )}
      </dl>

      {result.items?.length > 0 && (
        <ul className="pay-items">
          {result.items.map((item, i) => (
            <li key={i}>
              <span>
                {item.name} × {item.quantity}
              </span>
              <span>₹{modifyAmount(item.total)}</span>
            </li>
          ))}
          {result.pricing && (
            <li>
              <span>Delivery</span>
              <span>{result.pricing.shipping ? `₹${modifyAmount(result.pricing.shipping)}` : "Free"}</span>
            </li>
          )}
        </ul>
      )}

      <p className="pay-muted text-center">Please keep your Order ID for future reference.</p>
      <div className="pay-actions">
        <Link href="/shop" className="btn theme-btn-1 btn-effect-1 text-uppercase">
          Continue shopping
        </Link>
        <Link href="/" className="btn btn-transparent btn-effect-3 text-uppercase">
          Back to Home
        </Link>
      </div>
    </div>
  );
}
