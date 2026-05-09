import { useState, useEffect, useRef } from "react";
import { useLocation } from "wouter";
import {
  MessageSquare, Bot, Zap, Plug, BookOpen, Search,
  Settings, CreditCard, LayoutDashboard, ArrowRight
} from "lucide-react";

const commands = [
  { id: "dashboard", label: "Go to Dashboard", icon: LayoutDashboard, href: "/dashboard", category: "Navigate" },
  { id: "chat", label: "New Chat", icon: MessageSquare, href: "/chat", category: "Navigate" },
  { id: "agents", label: "Browse Agents", icon: Bot, href: "/agents", category: "Navigate" },
  { id: "workflows", label: "View Workflows", icon: Zap, href: "/workflows", category: "Navigate" },
  { id: "integrations", label: "Manage Integrations", icon: Plug, href: "/integrations", category: "Navigate" },
  { id: "knowledge", label: "Knowledge Base", icon: BookOpen, href: "/knowledge", category: "Navigate" },
  { id: "research", label: "Research Engine", icon: Search, href: "/research", category: "Navigate" },
  { id: "settings", label: "Settings", icon: Settings, href: "/settings", category: "Navigate" },
  { id: "billing", label: "Billing & Plans", icon: CreditCard, href: "/billing", category: "Navigate" },
];

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
}

export function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(0);
  const [, navigate] = useLocation();
  const inputRef = useRef<HTMLInputElement>(null);

  const filtered = commands.filter(
    c =>
      c.label.toLowerCase().includes(query.toLowerCase()) ||
      c.category.toLowerCase().includes(query.toLowerCase())
  );

  useEffect(() => {
    if (open) {
      setQuery("");
      setSelected(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [open]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        if (!open) return;
        onClose();
      }
      if (!open) return;
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowDown") setSelected(s => Math.min(s + 1, filtered.length - 1));
      if (e.key === "ArrowUp") setSelected(s => Math.max(s - 1, 0));
      if (e.key === "Enter" && filtered[selected]) {
        navigate(filtered[selected].href);
        onClose();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, filtered, selected, navigate, onClose]);

  if (!open) return null;

  const grouped = filtered.reduce<Record<string, typeof commands>>((acc, cmd) => {
    acc[cmd.category] = acc[cmd.category] ?? [];
    acc[cmd.category].push(cmd);
    return acc;
  }, {});

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[20vh]" onClick={onClose}>
      <div
        className="w-full max-w-[560px] mx-4 rounded-xl border border-[#2a2a2a] overflow-hidden animate-fade-in"
        style={{ background: "#111", boxShadow: "0 24px 80px rgba(0,0,0,0.8)" }}
        onClick={e => e.stopPropagation()}
      >
        {/* Input */}
        <div className="flex items-center gap-3 px-4 border-b border-[#1e1e1e]">
          <Search size={14} className="text-[#555] flex-shrink-0" />
          <input
            ref={inputRef}
            value={query}
            onChange={e => { setQuery(e.target.value); setSelected(0); }}
            placeholder="Search commands..."
            className="flex-1 py-3.5 bg-transparent text-[#f0f0f0] text-sm placeholder-[#444] outline-none"
          />
          <kbd className="text-[10px] text-[#444] bg-[#1a1a1a] border border-[#2a2a2a] px-1.5 py-0.5 rounded font-mono">ESC</kbd>
        </div>

        {/* Results */}
        <div className="max-h-[360px] overflow-y-auto py-2">
          {Object.entries(grouped).length === 0 ? (
            <div className="px-4 py-8 text-center text-[#444] text-sm">No commands found</div>
          ) : (
            Object.entries(grouped).map(([category, items]) => (
              <div key={category}>
                <div className="px-4 py-1.5 text-[10px] text-[#444] uppercase tracking-wider font-medium">{category}</div>
                {items.map((cmd) => {
                  const Icon = cmd.icon;
                  const idx = filtered.indexOf(cmd);
                  return (
                    <button
                      key={cmd.id}
                      className={`w-full flex items-center gap-3 px-4 py-2.5 text-left transition-colors ${
                        idx === selected ? "bg-[#1a1a1a] text-[#f0f0f0]" : "text-[#888] hover:bg-[#141414] hover:text-[#ccc]"
                      }`}
                      onMouseEnter={() => setSelected(idx)}
                      onClick={() => { navigate(cmd.href); onClose(); }}
                    >
                      <Icon size={14} className="flex-shrink-0" />
                      <span className="text-sm flex-1">{cmd.label}</span>
                      {idx === selected && <ArrowRight size={12} className="text-[#555]" />}
                    </button>
                  );
                })}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
