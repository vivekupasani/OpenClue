import { useState } from "react";
import { useCustomer, useListPlans } from "autumn-js/react";
import { AppLayout } from "../components/app-layout";

const PLAN_FEATURES: Record<string, string[]> = {
  free: ["100 messages / month", "3 AI agents", "2 knowledge bases", "Basic research", "Community support"],
  pro: ["Unlimited messages", "Unlimited agents", "Unlimited knowledge bases", "Advanced research + citations", "API access", "Priority support"],
  team: ["Everything in Pro", "Up to 20 seats", "Team collaboration", "Custom workflows", "SSO / SAML", "Dedicated support"],
};

const PLAN_COLORS: Record<string, string> = {
  free: "#64748b",
  pro: "#3b82f6",
  team: "#8b5cf6",
};

export default function BillingPage() {
  const { customer, isLoading: customerLoading, attach } = useCustomer();
  const { plans, isLoading: plansLoading } = useListPlans();
  const [attachingPlan, setAttachingPlan] = useState<string | null>(null);

  const currentPlanId = (customer?.products?.[0] as any)?.id ?? "free";

  async function handleAttach(planId: string) {
    setAttachingPlan(planId);
    try {
      await attach({ planId });
    } finally {
      setAttachingPlan(null);
    }
  }

  if (customerLoading || plansLoading) {
    return (
      <AppLayout>
        <div style={{ padding: 32, color: "#64748b", fontSize: 14 }}>Loading billing info...</div>
      </AppLayout>
    );
  }

  const displayPlans = (plans?.length ? plans : [
    { id: "free", name: "Free", price: { amount: 0, currency: "usd", interval: "month" } },
    { id: "pro", name: "Pro", price: { amount: 2000, currency: "usd", interval: "month" } },
    { id: "team", name: "Team", price: { amount: 7900, currency: "usd", interval: "month" } },
  ]) as Array<{ id: string; name: string; price?: { amount: number; currency: string; interval: string } }>;

  return (
    <AppLayout>
      <div style={{ padding: "32px", maxWidth: 900, margin: "0 auto" }}>
        {/* Header */}
        <div style={{ marginBottom: 32 }}>
          <h1 style={{ fontSize: 22, fontWeight: 600, color: "#f1f5f9", margin: 0 }}>Billing & Plans</h1>
          <p style={{ color: "#94a3b8", margin: "4px 0 0", fontSize: 14 }}>Manage your subscription and usage</p>
        </div>

        {/* Current usage */}
        {customer && (
          <div style={{ background: "#111827", border: "1px solid #1e293b", borderRadius: 12, padding: 20, marginBottom: 32 }}>
            <h2 style={{ fontSize: 14, fontWeight: 600, color: "#94a3b8", margin: "0 0 16px", textTransform: "uppercase", letterSpacing: "0.05em" }}>Current Plan</h2>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ width: 10, height: 10, borderRadius: "50%", background: PLAN_COLORS[currentPlanId] ?? "#64748b" }} />
              <span style={{ fontWeight: 600, color: "#f1f5f9", fontSize: 16, textTransform: "capitalize" }}>{currentPlanId}</span>
              {(customer.products?.[0] as any)?.status && (
                <span style={{ fontSize: 12, color: "#22c55e", background: "#22c55e22", padding: "2px 8px", borderRadius: 100 }}>
                  {(customer.products[0] as any).status}
                </span>
              )}
            </div>

            {/* Usage meters */}
            {customer.entitlements && Object.entries(customer.entitlements).map(([feature, entitlement]) => {
              const ent = entitlement as { usage?: number; limit?: number; unlimited?: boolean };
              if (!ent || ent.unlimited) return null;
              const pct = ent.limit ? Math.min(100, ((ent.usage ?? 0) / ent.limit) * 100) : 0;
              return (
                <div key={feature} style={{ marginTop: 16 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                    <span style={{ fontSize: 13, color: "#94a3b8", textTransform: "capitalize" }}>{feature.replace(/_/g, " ")}</span>
                    <span style={{ fontSize: 13, color: "#64748b" }}>{ent.usage ?? 0} / {ent.limit ?? "∞"}</span>
                  </div>
                  <div style={{ height: 4, background: "#1e293b", borderRadius: 2, overflow: "hidden" }}>
                    <div style={{ height: "100%", width: `${pct}%`, background: pct > 80 ? "#ef4444" : "#3b82f6", borderRadius: 2, transition: "width 0.3s" }} />
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Plan cards */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
          {displayPlans.map((plan) => {
            const planId = plan.id?.toLowerCase() ?? "";
            const isCurrent = planId === currentPlanId.toLowerCase();
            const features = PLAN_FEATURES[planId] ?? [];
            const color = PLAN_COLORS[planId] ?? "#64748b";
            const price = plan.price?.amount ?? 0;

            return (
              <div
                key={plan.id}
                style={{
                  background: "#111827",
                  border: `1px solid ${isCurrent ? color + "66" : "#1e293b"}`,
                  borderRadius: 16,
                  padding: 24,
                  position: "relative",
                  display: "flex",
                  flexDirection: "column",
                }}
              >
                {planId === "pro" && (
                  <div style={{ position: "absolute", top: -12, left: "50%", transform: "translateX(-50%)", background: "#3b82f6", color: "#fff", fontSize: 11, fontWeight: 700, padding: "3px 12px", borderRadius: 100, whiteSpace: "nowrap" }}>
                    POPULAR
                  </div>
                )}
                <div style={{ marginBottom: 16 }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: color, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 8 }}>
                    {plan.name}
                  </div>
                  <div style={{ display: "flex", alignItems: "baseline", gap: 4 }}>
                    <span style={{ fontSize: 30, fontWeight: 700, color: "#f1f5f9" }}>
                      ${(price / 100).toFixed(0)}
                    </span>
                    {price > 0 && <span style={{ fontSize: 13, color: "#64748b" }}>/mo</span>}
                  </div>
                </div>

                <ul style={{ listStyle: "none", padding: 0, margin: "0 0 24px", display: "flex", flexDirection: "column", gap: 8, flex: 1 }}>
                  {features.map((f, i) => (
                    <li key={i} style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
                      <span style={{ color: color, fontSize: 14, marginTop: 1 }}>✓</span>
                      <span style={{ color: "#94a3b8", fontSize: 13 }}>{f}</span>
                    </li>
                  ))}
                </ul>

                {isCurrent ? (
                  <button disabled style={{ background: "#1e293b", color: "#64748b", border: "1px solid #334155", borderRadius: 8, padding: "10px 0", fontSize: 14, width: "100%", cursor: "default" }}>
                    Current Plan
                  </button>
                ) : (
                  <button
                    onClick={() => handleAttach(plan.id)}
                    disabled={!!attachingPlan}
                    style={{
                      background: color,
                      color: "#fff",
                      border: "none",
                      borderRadius: 8,
                      padding: "10px 0",
                      fontSize: 14,
                      fontWeight: 600,
                      width: "100%",
                      cursor: "pointer",
                      opacity: attachingPlan === plan.id ? 0.7 : 1,
                    }}
                  >
                    {attachingPlan === plan.id ? "Processing..." : price === 0 ? "Downgrade" : "Upgrade"}
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* Billing portal */}
        <div style={{ marginTop: 24, textAlign: "center" }}>
          <button
            onClick={() => handleAttach(currentPlanId)}
            style={{ background: "transparent", color: "#64748b", border: "1px solid #1e293b", borderRadius: 8, padding: "8px 20px", cursor: "pointer", fontSize: 13 }}
          >
            Manage Billing →
          </button>
        </div>
      </div>
    </AppLayout>
  );
}
