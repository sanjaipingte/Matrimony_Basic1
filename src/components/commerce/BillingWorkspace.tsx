"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Check, CreditCard, Info, Receipt } from "lucide-react";
import { formatDateIst } from "@/lib/format/date";
import { extractApiError, safeParseJson } from "@/lib/http/client-fetch";
import type {
  OrderRecord,
  PlanRecord,
  SubscriptionRecord,
} from "@/types/database";

interface BillingSummary {
  entitlements: {
    planCode: string;
    planName: string;
    activeSubscription: SubscriptionRecord | null;
    features: PlanRecord["features"];
  };
  plans: PlanRecord[];
  orders: OrderRecord[];
  subscriptions: SubscriptionRecord[];
}

function formatInrAmount(paise: number): string {
  const rupees = paise / 100;
  const hasFractionalPaise = paise % 100 !== 0;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: hasFractionalPaise ? 2 : 0,
    maximumFractionDigits: hasFractionalPaise ? 2 : 0,
  }).format(rupees);
}

function formatPlanPrice(paise: number): string {
  if (paise === 0) return "Free";
  return formatInrAmount(paise);
}

export function BillingWorkspace({
  initialSummary,
  isSandboxEnabled = false,
}: {
  initialSummary: BillingSummary;
  isSandboxEnabled?: boolean;
}) {
  const [summary, setSummary] = useState(initialSummary);
  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function refresh() {
    try {
      const res = await fetch("/api/commerce/billing", { cache: "no-store" });
      if (res.ok) {
        const next = await safeParseJson<BillingSummary>(res);
        if (next) setSummary(next);
      }
    } catch {
      // Preserve current rendered state on transient refresh failure
    }
  }

  function handlePendingRazorpayCheckout(order: OrderRecord) {
    setErrorMsg(null);
    setStatusMsg(
      `Online payment gateway (Razorpay) integration is currently pending for order ${order.gatewayOrderId}. No real charge has been made. Please contact SAANJH Support for assisted enrollment${isSandboxEnabled ? ", or use the Dev Sandbox webhook controls to test local activation" : ""}.`
    );
  }

  async function handleCreateOrder(planCode: string) {
    setBusy(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const res = await fetch("/api/commerce/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planCode }),
      });
      const data = await safeParseJson<{
        order?: OrderRecord;
        sandboxNotice?: string;
        error?: { message?: string };
      }>(res);
      if (!res.ok || !data?.order) {
        setErrorMsg(
          extractApiError(data, "Could not create checkout order.")
        );
        return;
      }
      await refresh();
      setStatusMsg(
        `Order ${data.order.gatewayOrderId} created (Total incl. illustrative 18% GST: ${formatInrAmount(data.order.totalPaise)}). ${data.sandboxNotice ?? ""} Activation requires verified server webhook signature.`
      );
    } catch {
      setErrorMsg("Network error while creating checkout order. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function handleSimulateSandboxWebhook(
    orderId: string,
    outcome: "captured" | "failed"
  ) {
    setBusy(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const res = await fetch("/api/commerce/sandbox/simulate-webhook", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, outcome }),
      });
      const data = await safeParseJson<{
        subscriptionActivated?: boolean;
        orderStatus?: string;
        error?: { message?: string };
      }>(res);
      if (!res.ok || !data) {
        setErrorMsg(extractApiError(data, "Sandbox webhook test failed."));
        return;
      }
      await refresh();
      setStatusMsg(
        data.subscriptionActivated
          ? "[DEV SANDBOX] HMAC-signed payment.captured webhook verified — membership entitlements are now active!"
          : `[DEV SANDBOX] Signed webhook processed (order status: ${data.orderStatus ?? outcome}) — plan NOT activated.`
      );
    } catch {
      setErrorMsg("Network error while simulating webhook. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-8">
      {/* Current Entitlements */}
      <section className="rounded-3xl border border-gold/35 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-gold-dark">
              Current Active Membership
            </p>
            <h2 className="mt-1 font-heading text-3xl font-semibold text-burgundy">
              {summary.entitlements.planName}
            </h2>
            {summary.entitlements.activeSubscription ? (
              <p className="mt-1 text-xs font-medium text-gold-dark">
                Valid until{" "}
                {formatDateIst(summary.entitlements.activeSubscription.endsAt)}
              </p>
            ) : null}
            <p className="mt-1 text-sm text-charcoal-muted">
              Active interest limit:{" "}
              <strong>{summary.entitlements.features.activeInterestLimit}</strong>{" "}
              · Contact request allowance:{" "}
              <strong>{summary.entitlements.features.contactRequestLimit}</strong>{" "}
              · Dedicated matchmaker:{" "}
              <strong>
                {summary.entitlements.features.dedicatedMatchmaker ? "Yes" : "No"}
              </strong>
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/support"
              className="inline-flex min-h-[42px] items-center rounded-full border border-burgundy/35 bg-white px-4 py-2 text-xs font-medium text-burgundy hover:bg-ivory"
            >
              Support &amp; Assisted Case
            </Link>
            <Link
              href="/refund-policy"
              className="inline-flex min-h-[42px] items-center rounded-full border border-gold/45 bg-ivory px-4 py-2 text-xs font-medium text-burgundy"
            >
              Refund Policy
            </Link>
          </div>
        </div>
      </section>

      <div className="flex items-start gap-3 rounded-2xl border border-gold/40 bg-ivory p-4 text-sm text-charcoal">
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-burgundy" aria-hidden="true" />
        <p>
          <strong>Live Payment Gateway Pending Integration:</strong> Online
          payment capture via Razorpay is pending final vendor activation — no
          real charges are collected yet. Creating an order records your
          illustrative quote and receipt number; plan activation occurs strictly
          after server-verified HMAC-SHA256 webhook confirmation.
        </p>
      </div>

      {statusMsg ? (
        <p
          role="status"
          className="rounded-xl border border-gold/45 bg-white px-4 py-3 text-sm font-medium text-burgundy"
        >
          {statusMsg}
        </p>
      ) : null}

      {errorMsg ? (
        <p
          role="alert"
          className="rounded-xl border border-burgundy/40 bg-ivory px-4 py-3 text-sm font-medium text-burgundy"
        >
          {errorMsg}
        </p>
      ) : null}

      {/* Configurable Plans */}
      <div className="grid gap-6 lg:grid-cols-3">
        {summary.plans.map((plan) => {
          const isCurrent = summary.entitlements.planCode === plan.planCode;
          return (
            <article
              key={plan.planCode}
              className="flex flex-col rounded-3xl border border-gold/35 bg-white p-6 shadow-xs"
            >
              <h3 className="font-heading text-3xl font-semibold text-burgundy">
                {plan.planName}
              </h3>
              <p className="mt-2 font-display text-3xl font-semibold text-gold-dark">
                {formatPlanPrice(plan.pricePaise)}{" "}
                <span className="font-sans text-xs font-normal text-charcoal-muted">
                  {plan.durationDays ? `/ ${plan.durationDays} days` : ""}
                </span>
              </p>
              <p className="mt-3 text-sm text-charcoal-muted">
                {plan.description}
              </p>

              <ul className="mt-5 flex-1 space-y-2 text-sm text-charcoal">
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-gold-dark" aria-hidden="true" />
                  Up to {plan.features.activeInterestLimit} active interests
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-gold-dark" aria-hidden="true" />
                  Up to {plan.features.contactRequestLimit} contact requests
                </li>
                {plan.features.advancedSearch ? (
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-gold-dark" aria-hidden="true" />
                    Advanced filters &amp; priority support
                  </li>
                ) : null}
                {plan.features.dedicatedMatchmaker ? (
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-gold-dark" aria-hidden="true" />
                    Dedicated human matchmaker case
                  </li>
                ) : null}
              </ul>

              <div className="mt-6">
                {plan.pricePaise === 0 ? (
                  <span className="inline-flex min-h-[42px] w-full items-center justify-center rounded-full bg-ivory text-xs font-semibold text-burgundy">
                    {isCurrent ? "Current Base Tier" : "Included Default"}
                  </span>
                ) : (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleCreateOrder(plan.planCode)}
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-burgundy px-5 py-2.5 text-sm font-medium text-white hover:bg-burgundy-dark disabled:opacity-60"
                  >
                    <CreditCard className="h-4 w-4" aria-hidden="true" />
                    Create Checkout Order
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {/* Orders & Receipts */}
      <section className="rounded-3xl border border-gold/35 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex items-center gap-2 text-burgundy">
          <Receipt className="h-5 w-5 text-gold-dark" aria-hidden="true" />
          <h2 className="font-heading text-2xl font-semibold">
            Orders &amp; Receipts
          </h2>
        </div>

        {summary.orders.length === 0 ? (
          <p className="mt-3 text-sm text-charcoal-muted">
            No orders created yet.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead className="border-b border-gold/25 text-xs uppercase text-gold-dark">
                <tr>
                  <th className="py-2.5 pr-4">Receipt #</th>
                  <th className="py-2.5 pr-4">Plan</th>
                  <th className="py-2.5 pr-4">Subtotal + Tax</th>
                  <th className="py-2.5 pr-4">Total</th>
                  <th className="py-2.5 pr-4">Status</th>
                  <th className="py-2.5">Payment Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gold/15">
                {summary.orders.map((order) => (
                  <tr key={order.id}>
                    <td className="py-3 pr-4 font-mono text-xs text-burgundy">
                      {order.receiptNumber}
                    </td>
                    <td className="py-3 pr-4">{order.planCode}</td>
                    <td className="py-3 pr-4 text-charcoal-muted">
                      {formatInrAmount(order.amountPaise)} +{" "}
                      {formatInrAmount(order.taxPaise)}
                    </td>
                    <td className="py-3 pr-4 font-semibold text-burgundy">
                      {formatInrAmount(order.totalPaise)}
                    </td>
                    <td className="py-3 pr-4 capitalize">{order.status}</td>
                    <td className="py-3">
                      {order.status === "created" ? (
                        <div className="flex flex-wrap gap-1.5">
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handlePendingRazorpayCheckout(order)}
                            className="rounded-full border border-gold/60 bg-ivory px-3 py-1 text-xs font-medium text-burgundy hover:bg-gold/20 disabled:opacity-50"
                          >
                            Pay Online (Razorpay)
                          </button>
                          {isSandboxEnabled ? (
                            <>
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() =>
                                  handleSimulateSandboxWebhook(
                                    order.id,
                                    "captured"
                                  )
                                }
                                className="rounded-full bg-burgundy px-3 py-1 text-xs font-medium text-white hover:bg-burgundy-dark disabled:opacity-50"
                              >
                                Simulate Paid Webhook
                              </button>
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() =>
                                  handleSimulateSandboxWebhook(order.id, "failed")
                                }
                                className="rounded-full border border-burgundy/35 bg-white px-3 py-1 text-xs font-medium text-burgundy hover:bg-ivory disabled:opacity-50"
                              >
                                Simulate Failed
                              </button>
                            </>
                          ) : null}
                        </div>
                      ) : (
                        <span className="text-xs text-charcoal-muted">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
