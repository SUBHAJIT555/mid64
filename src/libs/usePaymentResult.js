"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { postPayment } from "@/libs/payment";

/**
 * Reads ?order_id= from the URL and asks api/mpurse.php for the confirmed status.
 * Returns { ready, orderId, reason, result }.
 */
export function usePaymentResult() {
  const params = useSearchParams();
  const orderId = params.get("order_id") || "";
  const reason = params.get("reason") || "";
  const [state, setState] = useState({ ready: !orderId, result: null });

  useEffect(() => {
    if (!orderId) return;
    let alive = true;
    postPayment({ action: "status", order_id: orderId })
      .then(({ data }) => {
        if (!alive || !data?.success) return setState({ ready: true, result: null });
        const items = Array.isArray(data.items) ? data.items : [];
        setState({
          ready: true,
          result: {
            status: data.status,
            orderId: data.order_id || orderId,
            amount: data.amount != null ? Number(data.amount) : null,
            transactionId: data.txn_id || null,
            rrn: data.rrn || null,
            customerName: data.customer_name || null,
            customerEmail: data.customer_email || null,
            receiptSent: Boolean(data.receipt_sent),
            paidBy: data.paid_by || "upi",
            pricing: data.pricing || null,
            items: items.map((it) => ({
              name: it.name,
              quantity: Number(it.quantity),
              total: Number(it.price) * Number(it.quantity),
            })),
          },
        });
      })
      .catch(() => alive && setState({ ready: true, result: null }));
    return () => {
      alive = false;
    };
  }, [orderId]);

  return { ...state, orderId, reason };
}
