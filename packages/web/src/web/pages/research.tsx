import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { AppLayout } from "../components/app-layout";

interface ResearchResult {
  title: string;
  url: string;
  snippet: string;
  source: string;
  relevanceScore?: number;
}

interface ResearchResponse {
  query: string;
  summary: string;
  results: ResearchResult[];
}

const SOURCES = [
  { id: "web", label: "Web", icon: "🌐" },
  { id: "academic", label: "Academic", icon: "🎓" },
  { id: "reddit", label: "Reddit", icon: "💬" },
  { id: "westlaw", label: "Westlaw", icon: "⚖️" },
  { id: "lexisnexis", label: "LexisNexis", icon: "📚" },
];

export default function ResearchPage() {
  const [query, setQuery] = useState("");
  const [selectedSources, setSelectedSources] = useState<string[]>(["web"]);
  const [result, setResult] = useState<ResearchResponse | null>(null);

  const searchMutation = useMutation({
    mutationFn: async () => {
      const r = await fetch("/api/research/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query, sources: selectedSources }),
      });
      if (!r.ok) throw new Error(await r.text());
      return r.json() as Promise<ResearchResponse>;
    },
    onSuccess: (data) => setResult(data),
  });

  function toggleSource(id: string) {
    setSelectedSources(s =>
      s.includes(id) ? s.filter(x => x !== id) : [...s, id]
    );
  }

  return (
    <AppLayout>
      <div style={{ padding: "32px", maxWidth: 900, margin: "0 auto" }}>
        {/* Header */}
        <div style={{ marginBottom: 32 }}>
          <h1 style={{ fontSize: 22, fontWeight: 600, color: "#f1f5f9", margin: 0 }}>Legal Research</h1>
          <p style={{ color: "#94a3b8", margin: "4px 0 0", fontSize: 14 }}>Search across legal databases, academic sources, and the web</p>
        </div>

        {/* Search box */}
        <div style={{ background: "#111827", border: "1px solid #1e293b", borderRadius: 12, padding: 20, marginBottom: 20 }}>
          <div style={{ display: "flex", gap: 10, marginBottom: 16 }}>
            <input
              value={query}
              onChange={e => setQuery(e.target.value)}
              onKeyDown={e => { if (e.key === "Enter" && query.trim() && selectedSources.length > 0) searchMutation.mutate(); }}
              placeholder="Search case law, statutes, regulations..."
              style={{
                flex: 1,
                background: "#1e293b",
                border: "1px solid #334155",
                borderRadius: 8,
                padding: "10px 14px",
                color: "#f1f5f9",
                fontSize: 14,
                outline: "none",
              }}
            />
            <button
              onClick={() => searchMutation.mutate()}
              disabled={!query.trim() || selectedSources.length === 0 || searchMutation.isPending}
              style={{
                background: "#3b82f6",
                color: "#fff",
                border: "none",
                borderRadius: 8,
                padding: "10px 24px",
                cursor: "pointer",
                fontSize: 14,
                fontWeight: 500,
                opacity: (!query.trim() || selectedSources.length === 0) ? 0.5 : 1,
              }}
            >
              {searchMutation.isPending ? "Searching..." : "Search"}
            </button>
          </div>

          {/* Source toggles */}
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {SOURCES.map(s => (
              <button
                key={s.id}
                onClick={() => toggleSource(s.id)}
                style={{
                  background: selectedSources.includes(s.id) ? "#3b82f622" : "transparent",
                  color: selectedSources.includes(s.id) ? "#60a5fa" : "#64748b",
                  border: `1px solid ${selectedSources.includes(s.id) ? "#3b82f644" : "#1e293b"}`,
                  borderRadius: 6,
                  padding: "5px 12px",
                  cursor: "pointer",
                  fontSize: 13,
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                <span>{s.icon}</span> {s.label}
              </button>
            ))}
          </div>
        </div>

        {/* Error */}
        {searchMutation.isError && (
          <div style={{ background: "#ef444411", border: "1px solid #ef444433", borderRadius: 8, padding: "12px 16px", marginBottom: 16, color: "#ef4444", fontSize: 14 }}>
            {(searchMutation.error as Error).message}
          </div>
        )}

        {/* Results */}
        {result && (
          <div>
            {/* Summary */}
            <div style={{ background: "#111827", border: "1px solid #8b5cf633", borderRadius: 12, padding: 20, marginBottom: 20 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
                <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#8b5cf6" }} />
                <span style={{ fontSize: 12, fontWeight: 600, color: "#8b5cf6", textTransform: "uppercase", letterSpacing: "0.05em" }}>AI Summary</span>
              </div>
              <p style={{ color: "#cbd5e1", fontSize: 14, lineHeight: 1.7, margin: 0 }}>{result.summary}</p>
            </div>

            {/* Results list */}
            <div style={{ marginBottom: 12 }}>
              <span style={{ fontSize: 13, color: "#475569" }}>{result.results.length} results for "{result.query}"</span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {result.results.map((r, i) => (
                <div
                  key={i}
                  style={{ background: "#111827", border: "1px solid #1e293b", borderRadius: 10, padding: "16px 20px" }}
                >
                  <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 10, marginBottom: 6 }}>
                    <a
                      href={r.url}
                      target="_blank"
                      rel="noreferrer"
                      style={{ color: "#60a5fa", fontWeight: 500, fontSize: 14, textDecoration: "none" }}
                    >
                      {r.title}
                    </a>
                    <span style={{ fontSize: 11, color: "#475569", background: "#1e293b", padding: "2px 8px", borderRadius: 4, whiteSpace: "nowrap" }}>
                      {r.source}
                    </span>
                  </div>
                  <p style={{ color: "#94a3b8", fontSize: 13, margin: "0 0 6px", lineHeight: 1.6 }}>{r.snippet}</p>
                  <a href={r.url} target="_blank" rel="noreferrer" style={{ color: "#475569", fontSize: 11 }}>{r.url}</a>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Empty state */}
        {!result && !searchMutation.isPending && (
          <div style={{ textAlign: "center", padding: "64px 0" }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>🔍</div>
            <p style={{ color: "#475569", fontSize: 14, margin: 0 }}>Enter a legal query to get AI-powered research results with citations</p>
          </div>
        )}

        {/* Loading state */}
        {searchMutation.isPending && (
          <div style={{ textAlign: "center", padding: "64px 0" }}>
            <div style={{ color: "#64748b", fontSize: 14 }}>Searching across {selectedSources.length} source{selectedSources.length !== 1 ? "s" : ""}...</div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
