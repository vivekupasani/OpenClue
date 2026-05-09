import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";
import { Bot, Plus, Trash2, Edit2, Zap, Globe, Lock, ChevronRight, X } from "lucide-react";

const MODELS = [
  "anthropic/claude-sonnet-4.6",
  "anthropic/claude-haiku-4.5",
  "openai/gpt-5.4",
  "openai/gpt-5.4-mini",
  "google/gemini-3-flash",
];

const CATEGORIES = ["general", "coding", "research", "writing", "data", "customer-support"];

const AVAILABLE_TOOLS = [
  { id: "webSearch", label: "Web Search", icon: "🔍" },
  { id: "codeExecute", label: "Code Execute", icon: "⚡" },
];

function AgentModal({ agent, onClose, onSave }: { agent?: any; onClose: () => void; onSave: (data: any) => void }) {
  const [form, setForm] = useState({
    name: agent?.name ?? "",
    description: agent?.description ?? "",
    systemPrompt: agent?.systemPrompt ?? "",
    model: agent?.model ?? MODELS[0],
    category: agent?.category ?? "general",
    isPublic: agent?.isPublic ?? false,
    tools: agent?.tools ? JSON.parse(agent.tools) : [] as string[],
  });

  const toggle = (field: string, val: any) => setForm(f => ({ ...f, [field]: val }));
  const toggleTool = (id: string) => setForm(f => ({
    ...f,
    tools: f.tools.includes(id) ? f.tools.filter((t: string) => t !== id) : [...f.tools, id],
  }));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-[560px] rounded-2xl border border-[#2a2a2a] bg-[#111] animate-fade-in overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#1e1e1e]">
          <h2 className="text-[15px] font-semibold text-[#f0f0f0]">{agent ? "Edit agent" : "Create agent"}</h2>
          <button onClick={onClose} className="text-[#444] hover:text-[#888] transition-colors"><X size={16} /></button>
        </div>
        <div className="p-6 space-y-4 overflow-y-auto max-h-[calc(100vh-200px)]">
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2">
              <label className="block text-[11px] text-[#555] mb-1.5 uppercase tracking-wider">Name</label>
              <input value={form.name} onChange={e => toggle("name", e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#1e1e1e] bg-[#0d0d0d] text-[#f0f0f0] text-sm placeholder-[#333] focus:border-[#3b82f6] outline-none transition-colors"
                placeholder="My Agent" />
            </div>
            <div>
              <label className="block text-[11px] text-[#555] mb-1.5 uppercase tracking-wider">Model</label>
              <select value={form.model} onChange={e => toggle("model", e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#1e1e1e] bg-[#0d0d0d] text-[#888] text-sm focus:border-[#3b82f6] outline-none appearance-none">
                {MODELS.map(m => <option key={m} value={m}>{m.split("/")[1]}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-[11px] text-[#555] mb-1.5 uppercase tracking-wider">Category</label>
              <select value={form.category} onChange={e => toggle("category", e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#1e1e1e] bg-[#0d0d0d] text-[#888] text-sm focus:border-[#3b82f6] outline-none appearance-none capitalize">
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-[11px] text-[#555] mb-1.5 uppercase tracking-wider">Description</label>
            <input value={form.description} onChange={e => toggle("description", e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#1e1e1e] bg-[#0d0d0d] text-[#f0f0f0] text-sm placeholder-[#333] focus:border-[#3b82f6] outline-none transition-colors"
              placeholder="What does this agent do?" />
          </div>
          <div>
            <label className="block text-[11px] text-[#555] mb-1.5 uppercase tracking-wider">System prompt</label>
            <textarea value={form.systemPrompt} onChange={e => toggle("systemPrompt", e.target.value)} rows={5}
              className="w-full px-3 py-2 rounded-lg border border-[#1e1e1e] bg-[#0d0d0d] text-[#f0f0f0] text-sm placeholder-[#333] focus:border-[#3b82f6] outline-none transition-colors resize-none font-mono"
              placeholder="You are a helpful assistant specialized in..." />
          </div>
          <div>
            <label className="block text-[11px] text-[#555] mb-2 uppercase tracking-wider">Tools</label>
            <div className="flex flex-wrap gap-2">
              {AVAILABLE_TOOLS.map(tool => (
                <button key={tool.id} onClick={() => toggleTool(tool.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-[12px] transition-all ${
                    form.tools.includes(tool.id)
                      ? "border-[#3b82f6] bg-[#1d2d4a] text-[#3b82f6]"
                      : "border-[#1e1e1e] text-[#555] hover:border-[#2a2a2a]"
                  }`}>
                  <span>{tool.icon}</span>
                  <span>{tool.label}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-center justify-between py-2">
            <div>
              <div className="text-[13px] text-[#888]">Public agent</div>
              <div className="text-[11px] text-[#444]">Visible in the marketplace</div>
            </div>
            <button
              onClick={() => toggle("isPublic", !form.isPublic)}
              className={`w-10 h-5 rounded-full transition-colors relative ${form.isPublic ? "bg-[#3b82f6]" : "bg-[#222]"}`}
            >
              <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all ${form.isPublic ? "right-0.5" : "left-0.5"}`} />
            </button>
          </div>
        </div>
        <div className="flex items-center justify-end gap-2 px-6 py-4 border-t border-[#1e1e1e]">
          <button onClick={onClose} className="px-4 py-2 rounded-lg border border-[#1e1e1e] text-[#666] hover:text-[#aaa] text-sm transition-colors">Cancel</button>
          <button onClick={() => onSave(form)} className="px-4 py-2 rounded-lg bg-[#3b82f6] hover:bg-[#2563eb] text-white text-sm font-medium transition-colors">
            {agent ? "Save changes" : "Create agent"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AgentsPage() {
  const qc = useQueryClient();
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<any>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["agents"],
    queryFn: async () => (await api.agents.$get()).json(),
  });

  const createAgent = useMutation({
    mutationFn: async (body: any) => (await api.agents.$post({ json: body })).json(),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["agents"] }); setShowModal(false); },
  });

  const deleteAgent = useMutation({
    mutationFn: async (id: string) => (await api.agents[":id"].$delete({ param: { id } })).json(),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["agents"] }),
  });

  const agents = data?.agents ?? [];
  const myAgents = agents.filter((a: any) => !a.isPublic);
  const marketplace = agents.filter((a: any) => a.isPublic);

  return (
    <div className="p-8 max-w-[1000px]">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-[#f0f0f0] tracking-tight">Agents</h1>
          <p className="text-[13px] text-[#555] mt-1">Build and manage autonomous AI agents</p>
        </div>
        <button
          onClick={() => { setEditing(null); setShowModal(true); }}
          className="flex items-center gap-2 bg-[#3b82f6] hover:bg-[#2563eb] text-white px-3.5 py-2 rounded-lg text-sm font-medium transition-colors"
        >
          <Plus size={14} /> New agent
        </button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => <div key={i} className="skeleton h-40 rounded-xl" />)}
        </div>
      ) : myAgents.length === 0 ? (
        <div className="text-center py-20 border border-[#1a1a1a] border-dashed rounded-2xl">
          <Bot size={32} className="text-[#222] mx-auto mb-4" />
          <h3 className="text-[15px] font-medium text-[#444] mb-2">No agents yet</h3>
          <p className="text-[13px] text-[#333] mb-4">Build custom agents with tools, memory, and system prompts</p>
          <button onClick={() => setShowModal(true)} className="flex items-center gap-2 bg-[#3b82f6] hover:bg-[#2563eb] text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors mx-auto">
            <Plus size={13} /> Create first agent
          </button>
        </div>
      ) : (
        <>
          <h2 className="text-[11px] text-[#444] uppercase tracking-wider mb-3 font-medium">My agents</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 mb-8">
            {myAgents.map((agent: any) => (
              <div key={agent.id} className="group p-4 rounded-xl border border-[#1a1a1a] bg-[#0d0d0d] hover:border-[#2a2a2a] transition-all">
                <div className="flex items-start justify-between mb-3">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#8b5cf6] to-[#3b82f6] flex items-center justify-center">
                    <Bot size={16} className="text-white" />
                  </div>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => { setEditing(agent); setShowModal(true); }} className="p-1.5 rounded-lg text-[#444] hover:text-[#888] hover:bg-[#1a1a1a] transition-all">
                      <Edit2 size={12} />
                    </button>
                    <button onClick={() => deleteAgent.mutate(agent.id)} className="p-1.5 rounded-lg text-[#444] hover:text-[#ef4444] hover:bg-[#1a0505] transition-all">
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
                <h3 className="text-[14px] font-semibold text-[#e0e0e0] mb-1">{agent.name}</h3>
                {agent.description && <p className="text-[12px] text-[#555] mb-3 line-clamp-2 leading-relaxed">{agent.description}</p>}
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-2 py-0.5 rounded-full bg-[#111] border border-[#1e1e1e] text-[10px] text-[#555] font-mono">
                    {agent.model?.split("/")[1]}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-[#111] border border-[#1e1e1e] text-[10px] text-[#555] capitalize">
                    {agent.category}
                  </span>
                  {agent.isPublic ? (
                    <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#0a1a0a] border border-[#1a2a1a] text-[10px] text-[#22c55e]">
                      <Globe size={9} /> Public
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#111] border border-[#1e1e1e] text-[10px] text-[#444]">
                      <Lock size={9} /> Private
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {marketplace.length > 0 && (
        <>
          <h2 className="text-[11px] text-[#444] uppercase tracking-wider mb-3 font-medium">Marketplace</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {marketplace.map((agent: any) => (
              <div key={agent.id} className="p-4 rounded-xl border border-[#1a1a1a] bg-[#0d0d0d] hover:border-[#2a2a2a] transition-all">
                <div className="flex items-start gap-3 mb-3">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#3b82f6] to-[#22c55e] flex items-center justify-center flex-shrink-0">
                    <Bot size={16} className="text-white" />
                  </div>
                  <div>
                    <h3 className="text-[14px] font-semibold text-[#e0e0e0]">{agent.name}</h3>
                    <span className="text-[10px] text-[#444] font-mono">{agent.model?.split("/")[1]}</span>
                  </div>
                </div>
                {agent.description && <p className="text-[12px] text-[#555] leading-relaxed">{agent.description}</p>}
              </div>
            ))}
          </div>
        </>
      )}

      {showModal && (
        <AgentModal
          agent={editing}
          onClose={() => { setShowModal(false); setEditing(null); }}
          onSave={data => createAgent.mutate(data)}
        />
      )}
    </div>
  );
}
