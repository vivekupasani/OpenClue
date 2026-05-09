import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { AppLayout } from "../components/app-layout";

interface Integration {
  id: string;
  provider: string;
  status: "connected" | "disconnected" | "error";
  config: string;
  connectedAt: string | null;
}

const PROVIDERS = [
  { id: "westlaw", name: "Westlaw", desc: "Case law & statutes", icon: "⚖️", category: "Legal Research" },
  { id: "lexisnexis", name: "LexisNexis", desc: "Legal research platform", icon: "📚", category: "Legal Research" },
  { id: "clio", name: "Clio", desc: "Practice management", icon: "🏛️", category: "Practice Management" },
  { id: "mycase", name: "MyCase", desc: "Legal practice software", icon: "💼", category: "Practice Management" },
  { id: "docusign", name: "DocuSign", desc: "eSignature platform", icon: "✍️", category: "Documents" },
  { id: "dropbox", name: "Dropbox", desc: "File storage & sync", icon: "📦", category: "Documents" },
  { id: "google_drive", name: "Google Drive", desc: "Cloud file storage", icon: "🗂️", category: "Documents" },
  { id: "outlook", name: "Outlook", desc: "Email & calendar", icon: "📧", category: "Communication" },
  { id: "slack", name: "Slack", desc: "Team messaging", icon: "💬", category: "Communication" },
  { id: "zoom", name: "Zoom", desc: "Video conferencing", icon: "📹", category: "Communication" },
  { id: "quickbooks", name: "QuickBooks", desc: "Accounting & billing", icon: "💰", category: "Billing" },
];

export default function IntegrationsPage() {
  const qc = useQueryClient();
  const [connectingProvider, setConnectingProvider] = useState<string | null>(null);
  const [apiKey, setApiKey] = useState("");

  const { data: integrations = [] } = useQuery<Integration[]>({
    queryKey: ["integrations"],
    queryFn: async () => {
      const r = await fetch("/api/integrations");
      if (!r.ok) throw new Error("Failed to fetch");
      return r.json();
    },
  });

  const connectMutation = useMutation({
    mutationFn: async ({ provider, config }: { provider: string; config: string }) => {
      const r = await fetch("/api/integrations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider, config, status: "connected" }),
      });
      if (!r.ok) throw new Error(await r.text());
      return r.json();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["integrations"] });
      setConnectingProvider(null);
      setApiKey("");
    },
  });

  const disconnectMutation = useMutation({
    mutationFn: async (id: string) => {
      const r = await fetch(`/api/integrations/${id}`, { method: "DELETE" });
      if (!r.ok) throw new Error(await r.text());
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["integrations"] }),
  });

  const connectedMap = new Map(integrations.map(i => [i.provider, i]));
  const categories = [...new Set(PROVIDERS.map(p => p.category))];

  return (
    <AppLayout>
      <div style={{ padding: "32px", maxWidth: 1000, margin: "0 auto" }}>
        {/* Header */}
        <div style={{ marginBottom: 32 }}>
          <h1 style={{ fontSize: 22, fontWeight: 600, color: "#f1f5f9", margin: 0 }}>Integrations</h1>
          <p style={{ color: "#94a3b8", margin: "4px 0 0", fontSize: 14 }}>Connect your legal tools and services</p>
        </div>

        {/* Connected summary */}
        {integrations.length > 0 && (
          <div style={{ background: "#111827", border: "1px solid #1e293b", borderRadius: 12, padding: "16px 20px", marginBottom: 32, display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#22c55e" }} />
            <span style={{ color: "#94a3b8", fontSize: 14 }}>
              <strong style={{ color: "#f1f5f9" }}>{integrations.filter(i => i.status === "connected").length}</strong> integration{integrations.filter(i => i.status === "connected").length !== 1 ? "s" : ""} connected
            </span>
          </div>
        )}

        {/* Catalog by category */}
        {categories.map(cat => (
          <div key={cat} style={{ marginBottom: 32 }}>
            <h2 style={{ fontSize: 13, fontWeight: 600, color: "#475569", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 12 }}>{cat}</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 12 }}>
              {PROVIDERS.filter(p => p.category === cat).map(provider => {
                const connected = connectedMap.get(provider.id);
                return (
                  <div key={provider.id} style={{ background: "#111827", border: `1px solid ${connected ? "#22c55e33" : "#1e293b"}`, borderRadius: 12, padding: 20, display: "flex", gap: 14, alignItems: "flex-start" }}>
                    <div style={{ fontSize: 28, lineHeight: 1 }}>{provider.icon}</div>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                        <span style={{ fontWeight: 600, color: "#f1f5f9", fontSize: 14 }}>{provider.name}</span>
                        {connected && (
                          <span style={{ fontSize: 10, fontWeight: 700, color: "#22c55e", background: "#22c55e22", padding: "1px 6px", borderRadius: 100, textTransform: "uppercase" }}>Connected</span>
                        )}
                      </div>
                      <p style={{ color: "#64748b", fontSize: 12, margin: "0 0 12px" }}>{provider.desc}</p>
                      {connected ? (
                        <button
                          onClick={() => disconnectMutation.mutate(connected.id)}
                          style={{ fontSize: 12, color: "#ef4444", background: "transparent", border: "1px solid #ef444433", borderRadius: 6, padding: "4px 10px", cursor: "pointer" }}
                        >
                          Disconnect
                        </button>
                      ) : (
                        <button
                          onClick={() => setConnectingProvider(provider.id)}
                          style={{ fontSize: 12, color: "#3b82f6", background: "#3b82f611", border: "1px solid #3b82f633", borderRadius: 6, padding: "4px 10px", cursor: "pointer" }}
                        >
                          Connect
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}

        {/* Connect modal */}
        {connectingProvider && (
          <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 50 }}>
            <div style={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 16, padding: 32, width: 440 }}>
              {(() => {
                const p = PROVIDERS.find(x => x.id === connectingProvider)!;
                return (
                  <>
                    <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 24 }}>
                      <span style={{ fontSize: 28 }}>{p.icon}</span>
                      <h2 style={{ fontSize: 18, fontWeight: 600, color: "#f1f5f9", margin: 0 }}>Connect {p.name}</h2>
                    </div>
                    <div style={{ marginBottom: 20 }}>
                      <label style={{ display: "block", fontSize: 13, color: "#94a3b8", marginBottom: 8 }}>API Key / Credentials</label>
                      <input
                        type="password"
                        value={apiKey}
                        onChange={e => setApiKey(e.target.value)}
                        placeholder="Enter your API key..."
                        style={{ width: "100%", background: "#1e293b", border: "1px solid #334155", borderRadius: 8, padding: "10px 12px", color: "#f1f5f9", fontSize: 14, boxSizing: "border-box" }}
                      />
                    </div>
                    <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
                      <button onClick={() => { setConnectingProvider(null); setApiKey(""); }} style={{ background: "#1e293b", color: "#94a3b8", border: "1px solid #334155", borderRadius: 8, padding: "8px 16px", cursor: "pointer", fontSize: 14 }}>Cancel</button>
                      <button
                        onClick={() => connectMutation.mutate({ provider: connectingProvider, config: JSON.stringify({ apiKey }) })}
                        disabled={!apiKey || connectMutation.isPending}
                        style={{ background: "#3b82f6", color: "#fff", border: "none", borderRadius: 8, padding: "8px 16px", cursor: "pointer", fontSize: 14, fontWeight: 500, opacity: !apiKey ? 0.5 : 1 }}
                      >
                        {connectMutation.isPending ? "Connecting..." : "Connect"}
                      </button>
                    </div>
                  </>
                );
              })()}
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
