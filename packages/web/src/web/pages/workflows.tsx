import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { AppLayout } from "../components/app-layout";

interface Workflow {
  id: string;
  name: string;
  description: string | null;
  status: "active" | "inactive" | "running" | "error";
  trigger: string;
  steps: string;
  lastRun: string | null;
  createdAt: string;
}

const statusColors: Record<string, string> = {
  active: "#22c55e",
  inactive: "#6b7280",
  running: "#3b82f6",
  error: "#ef4444",
};

export default function WorkflowsPage() {
  const qc = useQueryClient();
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({
    name: "",
    description: "",
    trigger: '{"type":"manual"}',
    steps: '[{"action":"log","message":"Hello"}]',
  });
  const [formError, setFormError] = useState("");

  const { data: workflows = [], isLoading } = useQuery<Workflow[]>({
    queryKey: ["workflows"],
    queryFn: async () => {
      const r = await fetch("/api/workflows");
      if (!r.ok) throw new Error("Failed to fetch");
      return r.json();
    },
  });

  const createMutation = useMutation({
    mutationFn: async (body: typeof form) => {
      const r = await fetch("/api/workflows", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!r.ok) throw new Error(await r.text());
      return r.json();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["workflows"] });
      setShowCreate(false);
      setForm({ name: "", description: "", trigger: '{"type":"manual"}', steps: '[{"action":"log","message":"Hello"}]' });
    },
    onError: (e: Error) => setFormError(e.message),
  });

  const runMutation = useMutation({
    mutationFn: async (id: string) => {
      const r = await fetch(`/api/workflows/${id}/run`, { method: "POST" });
      if (!r.ok) throw new Error(await r.text());
      return r.json();
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["workflows"] }),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const r = await fetch(`/api/workflows/${id}`, { method: "DELETE" });
      if (!r.ok) throw new Error(await r.text());
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["workflows"] }),
  });

  function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setFormError("");
    try {
      JSON.parse(form.trigger);
      JSON.parse(form.steps);
    } catch {
      setFormError("Trigger and Steps must be valid JSON");
      return;
    }
    createMutation.mutate(form);
  }

  return (
    <AppLayout>
      <div style={{ padding: "32px", maxWidth: 960, margin: "0 auto" }}>
        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 32 }}>
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 600, color: "#f1f5f9", margin: 0 }}>Workflows</h1>
            <p style={{ color: "#94a3b8", margin: "4px 0 0", fontSize: 14 }}>Automate tasks with trigger-based workflows</p>
          </div>
          <button
            onClick={() => setShowCreate(true)}
            style={{ background: "#3b82f6", color: "#fff", border: "none", borderRadius: 8, padding: "8px 16px", cursor: "pointer", fontSize: 14, fontWeight: 500 }}
          >
            + New Workflow
          </button>
        </div>

        {/* List */}
        {isLoading ? (
          <div style={{ color: "#64748b", fontSize: 14 }}>Loading...</div>
        ) : workflows.length === 0 ? (
          <div style={{ background: "#111827", border: "1px solid #1e293b", borderRadius: 12, padding: 48, textAlign: "center" }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>⚙️</div>
            <p style={{ color: "#94a3b8", margin: 0, fontSize: 14 }}>No workflows yet. Create one to automate your legal work.</p>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {workflows.map((wf) => (
              <div
                key={wf.id}
                style={{ background: "#111827", border: "1px solid #1e293b", borderRadius: 12, padding: "20px 24px", display: "flex", alignItems: "center", gap: 16 }}
              >
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
                    <span style={{ fontWeight: 600, color: "#f1f5f9", fontSize: 15 }}>{wf.name}</span>
                    <span style={{
                      background: statusColors[wf.status] + "22",
                      color: statusColors[wf.status],
                      fontSize: 11,
                      fontWeight: 600,
                      padding: "2px 8px",
                      borderRadius: 100,
                      textTransform: "uppercase",
                      letterSpacing: "0.04em",
                    }}>{wf.status}</span>
                  </div>
                  {wf.description && <p style={{ color: "#64748b", fontSize: 13, margin: 0 }}>{wf.description}</p>}
                  <p style={{ color: "#475569", fontSize: 12, margin: "6px 0 0" }}>
                    Last run: {wf.lastRun ? new Date(wf.lastRun).toLocaleString() : "Never"}
                  </p>
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <button
                    onClick={() => runMutation.mutate(wf.id)}
                    disabled={runMutation.isPending}
                    style={{ background: "#1e293b", color: "#94a3b8", border: "1px solid #334155", borderRadius: 6, padding: "6px 12px", cursor: "pointer", fontSize: 13 }}
                  >
                    ▶ Run
                  </button>
                  <button
                    onClick={() => { if (confirm("Delete this workflow?")) deleteMutation.mutate(wf.id); }}
                    style={{ background: "transparent", color: "#ef4444", border: "1px solid #ef444433", borderRadius: 6, padding: "6px 12px", cursor: "pointer", fontSize: 13 }}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Create Modal */}
        {showCreate && (
          <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 50 }}>
            <div style={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 16, padding: 32, width: 560, maxHeight: "85vh", overflowY: "auto" }}>
              <h2 style={{ fontSize: 18, fontWeight: 600, color: "#f1f5f9", margin: "0 0 24px" }}>New Workflow</h2>
              <form onSubmit={handleCreate} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                <div>
                  <label style={{ display: "block", fontSize: 13, color: "#94a3b8", marginBottom: 6 }}>Name *</label>
                  <input
                    required
                    value={form.name}
                    onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                    style={{ width: "100%", background: "#1e293b", border: "1px solid #334155", borderRadius: 8, padding: "8px 12px", color: "#f1f5f9", fontSize: 14, boxSizing: "border-box" }}
                  />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: 13, color: "#94a3b8", marginBottom: 6 }}>Description</label>
                  <input
                    value={form.description}
                    onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                    style={{ width: "100%", background: "#1e293b", border: "1px solid #334155", borderRadius: 8, padding: "8px 12px", color: "#f1f5f9", fontSize: 14, boxSizing: "border-box" }}
                  />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: 13, color: "#94a3b8", marginBottom: 6 }}>Trigger (JSON) *</label>
                  <textarea
                    rows={3}
                    value={form.trigger}
                    onChange={e => setForm(f => ({ ...f, trigger: e.target.value }))}
                    style={{ width: "100%", background: "#1e293b", border: "1px solid #334155", borderRadius: 8, padding: "8px 12px", color: "#f1f5f9", fontSize: 13, fontFamily: "monospace", resize: "vertical", boxSizing: "border-box" }}
                  />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: 13, color: "#94a3b8", marginBottom: 6 }}>Steps (JSON array) *</label>
                  <textarea
                    rows={5}
                    value={form.steps}
                    onChange={e => setForm(f => ({ ...f, steps: e.target.value }))}
                    style={{ width: "100%", background: "#1e293b", border: "1px solid #334155", borderRadius: 8, padding: "8px 12px", color: "#f1f5f9", fontSize: 13, fontFamily: "monospace", resize: "vertical", boxSizing: "border-box" }}
                  />
                </div>
                {formError && <p style={{ color: "#ef4444", fontSize: 13, margin: 0 }}>{formError}</p>}
                <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 8 }}>
                  <button type="button" onClick={() => setShowCreate(false)} style={{ background: "#1e293b", color: "#94a3b8", border: "1px solid #334155", borderRadius: 8, padding: "8px 16px", cursor: "pointer", fontSize: 14 }}>Cancel</button>
                  <button type="submit" disabled={createMutation.isPending} style={{ background: "#3b82f6", color: "#fff", border: "none", borderRadius: 8, padding: "8px 16px", cursor: "pointer", fontSize: 14, fontWeight: 500 }}>
                    {createMutation.isPending ? "Creating..." : "Create"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
