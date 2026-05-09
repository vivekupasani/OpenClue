import { useState, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { AppLayout } from "../components/app-layout";

interface KnowledgeBase {
  id: string;
  name: string;
  description: string | null;
  documentCount: number;
  createdAt: string;
}

interface KBDocument {
  id: string;
  knowledgeBaseId: string;
  filename: string;
  content: string;
  metadata: string;
  createdAt: string;
}

export default function KnowledgePage() {
  const qc = useQueryClient();
  const [selectedKB, setSelectedKB] = useState<KnowledgeBase | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [kbForm, setKBForm] = useState({ name: "", description: "" });
  const fileRef = useRef<HTMLInputElement>(null);

  const { data: kbs = [], isLoading } = useQuery<KnowledgeBase[]>({
    queryKey: ["knowledge-bases"],
    queryFn: async () => {
      const r = await fetch("/api/knowledge");
      if (!r.ok) throw new Error("Failed to fetch");
      return r.json();
    },
  });

  const { data: documents = [] } = useQuery<KBDocument[]>({
    queryKey: ["kb-docs", selectedKB?.id],
    enabled: !!selectedKB,
    queryFn: async () => {
      const r = await fetch(`/api/knowledge/${selectedKB!.id}/documents`);
      if (!r.ok) throw new Error("Failed to fetch");
      return r.json();
    },
  });

  const createKBMutation = useMutation({
    mutationFn: async (body: typeof kbForm) => {
      const r = await fetch("/api/knowledge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!r.ok) throw new Error(await r.text());
      return r.json();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["knowledge-bases"] });
      setShowCreate(false);
      setKBForm({ name: "", description: "" });
    },
  });

  const deleteKBMutation = useMutation({
    mutationFn: async (id: string) => {
      const r = await fetch(`/api/knowledge/${id}`, { method: "DELETE" });
      if (!r.ok) throw new Error(await r.text());
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["knowledge-bases"] });
      if (selectedKB) setSelectedKB(null);
    },
  });

  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      const text = await file.text();
      const r = await fetch(`/api/knowledge/${selectedKB!.id}/documents`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ filename: file.name, content: text, metadata: JSON.stringify({ size: file.size, type: file.type }) }),
      });
      if (!r.ok) throw new Error(await r.text());
      return r.json();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["kb-docs", selectedKB?.id] });
      qc.invalidateQueries({ queryKey: ["knowledge-bases"] });
    },
  });

  const deleteDocMutation = useMutation({
    mutationFn: async (docId: string) => {
      const r = await fetch(`/api/knowledge/${selectedKB!.id}/documents/${docId}`, { method: "DELETE" });
      if (!r.ok) throw new Error(await r.text());
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["kb-docs", selectedKB?.id] });
      qc.invalidateQueries({ queryKey: ["knowledge-bases"] });
    },
  });

  return (
    <AppLayout>
      <div style={{ display: "flex", height: "100%" }}>
        {/* KB List sidebar */}
        <div style={{ width: 280, borderRight: "1px solid #1e293b", padding: 20, overflowY: "auto" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
            <h2 style={{ fontSize: 15, fontWeight: 600, color: "#f1f5f9", margin: 0 }}>Knowledge Bases</h2>
            <button
              onClick={() => setShowCreate(true)}
              style={{ background: "#3b82f6", color: "#fff", border: "none", borderRadius: 6, width: 28, height: 28, cursor: "pointer", fontSize: 18, lineHeight: "28px", textAlign: "center", padding: 0 }}
            >+</button>
          </div>

          {isLoading ? (
            <div style={{ color: "#64748b", fontSize: 13 }}>Loading...</div>
          ) : kbs.length === 0 ? (
            <p style={{ color: "#475569", fontSize: 13, margin: 0 }}>No knowledge bases yet.</p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {kbs.map(kb => (
                <div
                  key={kb.id}
                  onClick={() => setSelectedKB(kb)}
                  style={{
                    padding: "10px 12px",
                    borderRadius: 8,
                    cursor: "pointer",
                    background: selectedKB?.id === kb.id ? "#1e293b" : "transparent",
                    border: `1px solid ${selectedKB?.id === kb.id ? "#334155" : "transparent"}`,
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <span style={{ fontWeight: 500, color: "#e2e8f0", fontSize: 13 }}>{kb.name}</span>
                    <span style={{ fontSize: 11, color: "#475569" }}>{kb.documentCount} docs</span>
                  </div>
                  {kb.description && <p style={{ color: "#64748b", fontSize: 12, margin: "2px 0 0" }}>{kb.description}</p>}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Documents panel */}
        <div style={{ flex: 1, padding: 32, overflowY: "auto" }}>
          {!selectedKB ? (
            <div style={{ height: "100%", display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 16 }}>
              <div style={{ fontSize: 48 }}>📂</div>
              <p style={{ color: "#64748b", fontSize: 14, margin: 0 }}>Select a knowledge base to view documents</p>
              <button
                onClick={() => setShowCreate(true)}
                style={{ background: "#3b82f6", color: "#fff", border: "none", borderRadius: 8, padding: "8px 20px", cursor: "pointer", fontSize: 14, fontWeight: 500 }}
              >
                Create Knowledge Base
              </button>
            </div>
          ) : (
            <>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
                <div>
                  <h1 style={{ fontSize: 20, fontWeight: 600, color: "#f1f5f9", margin: 0 }}>{selectedKB.name}</h1>
                  {selectedKB.description && <p style={{ color: "#64748b", fontSize: 13, margin: "4px 0 0" }}>{selectedKB.description}</p>}
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <input
                    ref={fileRef}
                    type="file"
                    accept=".txt,.md,.pdf,.docx"
                    style={{ display: "none" }}
                    onChange={e => {
                      const f = e.target.files?.[0];
                      if (f) uploadMutation.mutate(f);
                      e.target.value = "";
                    }}
                  />
                  <button
                    onClick={() => fileRef.current?.click()}
                    disabled={uploadMutation.isPending}
                    style={{ background: "#3b82f6", color: "#fff", border: "none", borderRadius: 8, padding: "8px 16px", cursor: "pointer", fontSize: 13, fontWeight: 500 }}
                  >
                    {uploadMutation.isPending ? "Uploading..." : "↑ Upload Document"}
                  </button>
                  <button
                    onClick={() => { if (confirm(`Delete "${selectedKB.name}"?`)) deleteKBMutation.mutate(selectedKB.id); }}
                    style={{ background: "transparent", color: "#ef4444", border: "1px solid #ef444433", borderRadius: 8, padding: "8px 16px", cursor: "pointer", fontSize: 13 }}
                  >
                    Delete KB
                  </button>
                </div>
              </div>

              {documents.length === 0 ? (
                <div style={{ background: "#111827", border: "1px dashed #1e293b", borderRadius: 12, padding: 48, textAlign: "center" }}>
                  <p style={{ color: "#475569", fontSize: 14, margin: 0 }}>No documents yet. Upload a .txt, .md, .pdf, or .docx file.</p>
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {documents.map(doc => (
                    <div
                      key={doc.id}
                      style={{ background: "#111827", border: "1px solid #1e293b", borderRadius: 10, padding: "14px 18px", display: "flex", alignItems: "center", gap: 12 }}
                    >
                      <div style={{ fontSize: 22 }}>📄</div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 500, color: "#e2e8f0", fontSize: 14 }}>{doc.filename}</div>
                        <div style={{ color: "#475569", fontSize: 12, marginTop: 2 }}>
                          {doc.content.length.toLocaleString()} chars · {new Date(doc.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                      <button
                        onClick={() => deleteDocMutation.mutate(doc.id)}
                        style={{ background: "transparent", color: "#ef4444", border: "none", cursor: "pointer", fontSize: 13, padding: "4px 8px" }}
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Create KB Modal */}
      {showCreate && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 50 }}>
          <div style={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 16, padding: 32, width: 440 }}>
            <h2 style={{ fontSize: 18, fontWeight: 600, color: "#f1f5f9", margin: "0 0 24px" }}>New Knowledge Base</h2>
            <form
              onSubmit={e => { e.preventDefault(); createKBMutation.mutate(kbForm); }}
              style={{ display: "flex", flexDirection: "column", gap: 16 }}
            >
              <div>
                <label style={{ display: "block", fontSize: 13, color: "#94a3b8", marginBottom: 6 }}>Name *</label>
                <input
                  required
                  value={kbForm.name}
                  onChange={e => setKBForm(f => ({ ...f, name: e.target.value }))}
                  style={{ width: "100%", background: "#1e293b", border: "1px solid #334155", borderRadius: 8, padding: "8px 12px", color: "#f1f5f9", fontSize: 14, boxSizing: "border-box" }}
                />
              </div>
              <div>
                <label style={{ display: "block", fontSize: 13, color: "#94a3b8", marginBottom: 6 }}>Description</label>
                <input
                  value={kbForm.description}
                  onChange={e => setKBForm(f => ({ ...f, description: e.target.value }))}
                  style={{ width: "100%", background: "#1e293b", border: "1px solid #334155", borderRadius: 8, padding: "8px 12px", color: "#f1f5f9", fontSize: 14, boxSizing: "border-box" }}
                />
              </div>
              <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 8 }}>
                <button type="button" onClick={() => setShowCreate(false)} style={{ background: "#1e293b", color: "#94a3b8", border: "1px solid #334155", borderRadius: 8, padding: "8px 16px", cursor: "pointer", fontSize: 14 }}>Cancel</button>
                <button type="submit" disabled={createKBMutation.isPending} style={{ background: "#3b82f6", color: "#fff", border: "none", borderRadius: 8, padding: "8px 16px", cursor: "pointer", fontSize: 14, fontWeight: 500 }}>
                  {createKBMutation.isPending ? "Creating..." : "Create"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
