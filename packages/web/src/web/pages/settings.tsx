import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { authClient } from "../lib/auth";
import { AppLayout } from "../components/app-layout";

interface ApiKey {
  id: string;
  name: string;
  key: string;
  lastUsed: string | null;
  createdAt: string;
}

export default function SettingsPage() {
  const qc = useQueryClient();
  const { data: session } = authClient.useSession();
  const user = session?.user;

  const [profileForm, setProfileForm] = useState({ name: user?.name ?? "", email: user?.email ?? "" });
  const [profileSaved, setProfileSaved] = useState(false);
  const [newKeyName, setNewKeyName] = useState("");
  const [generatedKey, setGeneratedKey] = useState<string | null>(null);

  const { data: apiKeys = [] } = useQuery<ApiKey[]>({
    queryKey: ["api-keys"],
    queryFn: async () => {
      const r = await fetch("/api/settings/api-keys");
      if (!r.ok) throw new Error("Failed to fetch");
      return r.json();
    },
  });

  const updateProfileMutation = useMutation({
    mutationFn: async (body: typeof profileForm) => {
      const r = await fetch("/api/settings/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!r.ok) throw new Error(await r.text());
      return r.json();
    },
    onSuccess: () => {
      setProfileSaved(true);
      setTimeout(() => setProfileSaved(false), 3000);
    },
  });

  const createKeyMutation = useMutation({
    mutationFn: async (name: string) => {
      const r = await fetch("/api/settings/api-keys", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      if (!r.ok) throw new Error(await r.text());
      return r.json() as Promise<ApiKey & { fullKey: string }>;
    },
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ["api-keys"] });
      setGeneratedKey(data.fullKey ?? data.key);
      setNewKeyName("");
    },
  });

  const deleteKeyMutation = useMutation({
    mutationFn: async (id: string) => {
      const r = await fetch(`/api/settings/api-keys/${id}`, { method: "DELETE" });
      if (!r.ok) throw new Error(await r.text());
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["api-keys"] }),
  });

  return (
    <AppLayout>
      <div style={{ padding: "32px", maxWidth: 720, margin: "0 auto" }}>
        <h1 style={{ fontSize: 22, fontWeight: 600, color: "#f1f5f9", margin: "0 0 32px" }}>Settings</h1>

        {/* Profile */}
        <section style={{ background: "#111827", border: "1px solid #1e293b", borderRadius: 12, padding: 24, marginBottom: 24 }}>
          <h2 style={{ fontSize: 15, fontWeight: 600, color: "#f1f5f9", margin: "0 0 20px" }}>Profile</h2>
          <form
            onSubmit={e => { e.preventDefault(); updateProfileMutation.mutate(profileForm); }}
            style={{ display: "flex", flexDirection: "column", gap: 14 }}
          >
            <div>
              <label style={{ display: "block", fontSize: 13, color: "#94a3b8", marginBottom: 6 }}>Full Name</label>
              <input
                value={profileForm.name}
                onChange={e => setProfileForm(f => ({ ...f, name: e.target.value }))}
                style={{ width: "100%", background: "#1e293b", border: "1px solid #334155", borderRadius: 8, padding: "8px 12px", color: "#f1f5f9", fontSize: 14, boxSizing: "border-box" }}
              />
            </div>
            <div>
              <label style={{ display: "block", fontSize: 13, color: "#94a3b8", marginBottom: 6 }}>Email</label>
              <input
                type="email"
                value={profileForm.email}
                onChange={e => setProfileForm(f => ({ ...f, email: e.target.value }))}
                style={{ width: "100%", background: "#1e293b", border: "1px solid #334155", borderRadius: 8, padding: "8px 12px", color: "#f1f5f9", fontSize: 14, boxSizing: "border-box" }}
              />
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <button
                type="submit"
                disabled={updateProfileMutation.isPending}
                style={{ background: "#3b82f6", color: "#fff", border: "none", borderRadius: 8, padding: "8px 20px", cursor: "pointer", fontSize: 14, fontWeight: 500 }}
              >
                {updateProfileMutation.isPending ? "Saving..." : "Save Changes"}
              </button>
              {profileSaved && <span style={{ color: "#22c55e", fontSize: 13 }}>✓ Saved</span>}
            </div>
          </form>
        </section>

        {/* API Keys */}
        <section style={{ background: "#111827", border: "1px solid #1e293b", borderRadius: 12, padding: 24, marginBottom: 24 }}>
          <h2 style={{ fontSize: 15, fontWeight: 600, color: "#f1f5f9", margin: "0 0 6px" }}>API Keys</h2>
          <p style={{ color: "#64748b", fontSize: 13, margin: "0 0 20px" }}>Use these keys to access the OpenClaw API from your applications.</p>

          {/* Generated key banner */}
          {generatedKey && (
            <div style={{ background: "#22c55e11", border: "1px solid #22c55e33", borderRadius: 8, padding: "12px 16px", marginBottom: 16 }}>
              <p style={{ color: "#22c55e", fontSize: 13, margin: "0 0 8px" }}>✓ Key generated — copy it now, it won't be shown again</p>
              <code style={{ color: "#f1f5f9", fontSize: 13, fontFamily: "monospace", background: "#1e293b", padding: "4px 8px", borderRadius: 4, display: "block", wordBreak: "break-all" }}>
                {generatedKey}
              </code>
              <button onClick={() => { navigator.clipboard.writeText(generatedKey); }} style={{ marginTop: 8, fontSize: 12, color: "#64748b", background: "transparent", border: "none", cursor: "pointer" }}>
                Copy to clipboard
              </button>
            </div>
          )}

          {/* Existing keys */}
          {apiKeys.length > 0 && (
            <div style={{ marginBottom: 16, display: "flex", flexDirection: "column", gap: 8 }}>
              {apiKeys.map(key => (
                <div key={key.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", background: "#1e293b", borderRadius: 8, padding: "10px 14px" }}>
                  <div>
                    <div style={{ fontWeight: 500, color: "#e2e8f0", fontSize: 13 }}>{key.name}</div>
                    <div style={{ color: "#475569", fontSize: 12, marginTop: 2, fontFamily: "monospace" }}>{key.key}</div>
                    <div style={{ color: "#334155", fontSize: 11, marginTop: 2 }}>
                      Created {new Date(key.createdAt).toLocaleDateString()} {key.lastUsed ? `· Last used ${new Date(key.lastUsed).toLocaleDateString()}` : "· Never used"}
                    </div>
                  </div>
                  <button
                    onClick={() => { if (confirm("Delete this API key?")) deleteKeyMutation.mutate(key.id); }}
                    style={{ color: "#ef4444", background: "transparent", border: "none", cursor: "pointer", fontSize: 13 }}
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Create new key */}
          <div style={{ display: "flex", gap: 8 }}>
            <input
              value={newKeyName}
              onChange={e => setNewKeyName(e.target.value)}
              placeholder="Key name (e.g. Production)"
              style={{ flex: 1, background: "#1e293b", border: "1px solid #334155", borderRadius: 8, padding: "8px 12px", color: "#f1f5f9", fontSize: 14 }}
            />
            <button
              onClick={() => { if (newKeyName.trim()) createKeyMutation.mutate(newKeyName.trim()); }}
              disabled={!newKeyName.trim() || createKeyMutation.isPending}
              style={{ background: "#3b82f6", color: "#fff", border: "none", borderRadius: 8, padding: "8px 16px", cursor: "pointer", fontSize: 14, fontWeight: 500, opacity: !newKeyName.trim() ? 0.5 : 1 }}
            >
              {createKeyMutation.isPending ? "Generating..." : "Generate Key"}
            </button>
          </div>
        </section>

        {/* Danger Zone */}
        <section style={{ background: "#111827", border: "1px solid #ef444433", borderRadius: 12, padding: 24 }}>
          <h2 style={{ fontSize: 15, fontWeight: 600, color: "#ef4444", margin: "0 0 12px" }}>Danger Zone</h2>
          <p style={{ color: "#64748b", fontSize: 13, margin: "0 0 16px" }}>Permanently delete your account and all associated data. This cannot be undone.</p>
          <button
            onClick={() => {
              if (confirm("Are you absolutely sure? This will permanently delete your account.")) {
                authClient.deleteUser();
              }
            }}
            style={{ background: "#ef44441a", color: "#ef4444", border: "1px solid #ef444433", borderRadius: 8, padding: "8px 16px", cursor: "pointer", fontSize: 14, fontWeight: 500 }}
          >
            Delete Account
          </button>
        </section>
      </div>
    </AppLayout>
  );
}
