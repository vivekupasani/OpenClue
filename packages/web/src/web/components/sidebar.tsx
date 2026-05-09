import { Link, useLocation } from "wouter";
import {
  MessageSquare, Bot, Zap, Plug, BookOpen, Search,
  Settings, CreditCard, LayoutDashboard, ChevronRight,
  Plus, Command, LogOut, User, ChevronLeft
} from "lucide-react";
import { useState } from "react";
import { authClient } from "../lib/auth";

const navItems = [
  { icon: LayoutDashboard, label: "Dashboard", href: "/dashboard" },
  { icon: MessageSquare, label: "Chat", href: "/chat" },
  { icon: Bot, label: "Agents", href: "/agents" },
  { icon: Zap, label: "Workflows", href: "/workflows" },
  { icon: Plug, label: "Integrations", href: "/integrations" },
  { icon: BookOpen, label: "Knowledge", href: "/knowledge" },
  { icon: Search, label: "Research", href: "/research" },
];

const bottomItems = [
  { icon: Settings, label: "Settings", href: "/settings" },
  { icon: CreditCard, label: "Billing", href: "/billing" },
];

export function Sidebar({ onCommandPalette }: { onCommandPalette?: () => void }) {
  const [location] = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const { data: session } = authClient.useSession();

  const isActive = (href: string) => location.startsWith(href);

  return (
    <aside
      className="flex flex-col h-screen border-r border-[#1a1a1a] transition-all duration-200 flex-shrink-0 relative"
      style={{
        width: collapsed ? 56 : 232,
        background: "#0d0d0d",
      }}
    >
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-4 h-12 border-b border-[#1a1a1a] flex-shrink-0">
        <div className="w-6 h-6 rounded-md bg-[#3b82f6] flex items-center justify-center flex-shrink-0">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
            <path d="M12 2L4 7v5c0 5.5 3.5 10.7 8 12 4.5-1.3 8-6.5 8-12V7L12 2z" fill="white" opacity="0.9"/>
            <path d="M9 12l2 2 4-4" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
        {!collapsed && (
          <span className="font-semibold text-[13px] text-[#f0f0f0] tracking-tight">OpenClaw</span>
        )}
        {!collapsed && (
          <button
            onClick={() => setCollapsed(true)}
            className="ml-auto p-1 rounded hover:bg-[#1a1a1a] text-[#555] hover:text-[#888] transition-colors"
          >
            <ChevronLeft size={13} />
          </button>
        )}
      </div>

      {/* Collapse toggle when collapsed */}
      {collapsed && (
        <button
          onClick={() => setCollapsed(false)}
          className="mx-auto mt-2 p-1.5 rounded hover:bg-[#1a1a1a] text-[#555] hover:text-[#888] transition-colors"
        >
          <ChevronRight size={13} />
        </button>
      )}

      {/* Command palette shortcut */}
      {!collapsed && (
        <div className="px-3 pt-3 pb-2">
          <button
            onClick={onCommandPalette}
            className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md bg-[#111] border border-[#1e1e1e] text-[#555] hover:text-[#888] hover:border-[#2a2a2a] transition-all text-xs"
          >
            <Command size={11} />
            <span>Search or run...</span>
            <span className="ml-auto font-mono text-[10px] bg-[#1a1a1a] px-1.5 py-0.5 rounded">⌘K</span>
          </button>
        </div>
      )}

      {/* New Chat */}
      <div className={`px-3 pb-2 ${collapsed ? "flex justify-center pt-2" : ""}`}>
        <Link href="/chat">
          <button
            className={`flex items-center gap-2 rounded-md bg-[#3b82f6] hover:bg-[#2563eb] text-white transition-colors text-xs font-medium ${
              collapsed ? "w-8 h-8 justify-center" : "w-full px-2.5 py-1.5"
            }`}
          >
            <Plus size={13} />
            {!collapsed && <span>New Chat</span>}
          </button>
        </Link>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-2 space-y-0.5 overflow-y-auto">
        {navItems.map(({ icon: Icon, label, href }) => (
          <Link key={href} href={href}>
            <div
              className={`flex items-center gap-2.5 px-2.5 py-1.5 rounded-md cursor-pointer transition-all ${
                isActive(href)
                  ? "bg-[#1a1a1a] text-[#f0f0f0]"
                  : "text-[#666] hover:text-[#aaa] hover:bg-[#141414]"
              } ${collapsed ? "justify-center" : ""}`}
              title={collapsed ? label : undefined}
            >
              <Icon size={15} className="flex-shrink-0" />
              {!collapsed && <span className="text-[13px]">{label}</span>}
            </div>
          </Link>
        ))}
      </nav>

      {/* Bottom */}
      <div className="px-2 pb-2 space-y-0.5 border-t border-[#1a1a1a] pt-2">
        {bottomItems.map(({ icon: Icon, label, href }) => (
          <Link key={href} href={href}>
            <div
              className={`flex items-center gap-2.5 px-2.5 py-1.5 rounded-md cursor-pointer transition-all ${
                isActive(href)
                  ? "bg-[#1a1a1a] text-[#f0f0f0]"
                  : "text-[#666] hover:text-[#aaa] hover:bg-[#141414]"
              } ${collapsed ? "justify-center" : ""}`}
              title={collapsed ? label : undefined}
            >
              <Icon size={15} className="flex-shrink-0" />
              {!collapsed && <span className="text-[13px]">{label}</span>}
            </div>
          </Link>
        ))}

        {/* User */}
        {session?.user && (
          <div className={`flex items-center gap-2 px-2 py-1.5 mt-1 ${collapsed ? "justify-center" : ""}`}>
            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-[#3b82f6] to-[#8b5cf6] flex items-center justify-center text-white text-[10px] font-semibold flex-shrink-0">
              {session.user.name?.[0]?.toUpperCase() ?? "U"}
            </div>
            {!collapsed && (
              <div className="flex-1 min-w-0">
                <div className="text-[12px] text-[#aaa] truncate">{session.user.name}</div>
              </div>
            )}
            {!collapsed && (
              <button
                onClick={() => authClient.signOut()}
                className="p-1 text-[#444] hover:text-[#888] transition-colors"
                title="Sign out"
              >
                <LogOut size={12} />
              </button>
            )}
          </div>
        )}
      </div>
    </aside>
  );
}
