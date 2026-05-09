import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { api } from "../lib/api";
import { authClient } from "../lib/auth";
import {
  MessageSquare, Bot, Zap, Plug, BookOpen, Search,
  ArrowRight, TrendingUp, Clock, Plus, Activity
} from "lucide-react";

const quickActions = [
  { icon: MessageSquare, label: "New Chat", href: "/chat", color: "#3b82f6", desc: "Start a conversation" },
  { icon: Bot, label: "Create Agent", href: "/agents", color: "#8b5cf6", desc: "Build a custom agent" },
  { icon: Zap, label: "New Workflow", href: "/workflows", color: "#f59e0b", desc: "Automate tasks" },
  { icon: Search, label: "Research", href: "/research", color: "#06b6d4", desc: "Search everything" },
];

function StatCard({ label, value, icon: Icon, color, loading }: any) {
  return (
    <div className="p-4 rounded-xl border border-[#1a1a1a] bg-[#0d0d0d]">
      <div className="flex items-center justify-between mb-3">
        <span className="text-[12px] text-[#555]">{label}</span>
        <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: `${color}15` }}>
          <Icon size={14} style={{ color }} />
        </div>
      </div>
      {loading ? (
        <div className="skeleton h-7 w-16" />
      ) : (
        <div className="text-2xl font-bold text-[#f0f0f0]">{value}</div>
      )}
    </div>
  );
}

export default function DashboardPage() {
  const { data: session } = authClient.useSession();
  const { data: chatsData, isLoading: chatsLoading } = useQuery({
    queryKey: ["chats"],
    queryFn: async () => (await api.chats.$get()).json(),
  });
  const { data: agentsData, isLoading: agentsLoading } = useQuery({
    queryKey: ["agents"],
    queryFn: async () => (await api.agents.$get()).json(),
  });
  const { data: workflowsData, isLoading: wfLoading } = useQuery({
    queryKey: ["workflows"],
    queryFn: async () => (await api.workflows.$get()).json(),
  });
  const { data: integrationsData, isLoading: intLoading } = useQuery({
    queryKey: ["integrations"],
    queryFn: async () => (await api.integrations.$get()).json(),
  });

  const name = session?.user?.name?.split(" ")[0] ?? "there";
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  const recentChats = chatsData?.chats?.slice(0, 5) ?? [];
  const activeWorkflows = workflowsData?.workflows?.filter((w: any) => w.status === "active").length ?? 0;

  return (
    <div className="p-8 max-w-[1000px]">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-[#f0f0f0] tracking-tight">
          {greeting}, {name}
        </h1>
        <p className="text-[13px] text-[#555] mt-1">Your AI workspace is ready.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
        <StatCard label="Chats" value={chatsData?.chats?.length ?? 0} icon={MessageSquare} color="#3b82f6" loading={chatsLoading} />
        <StatCard label="Agents" value={agentsData?.agents?.length ?? 0} icon={Bot} color="#8b5cf6" loading={agentsLoading} />
        <StatCard label="Active Workflows" value={activeWorkflows} icon={Zap} color="#f59e0b" loading={wfLoading} />
        <StatCard label="Connected Apps" value={integrationsData?.integrations?.length ?? 0} icon={Plug} color="#22c55e" loading={intLoading} />
      </div>

      {/* Quick Actions */}
      <div className="mb-8">
        <h2 className="text-[12px] text-[#555] uppercase tracking-wider mb-3 font-medium">Quick actions</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {quickActions.map(({ icon: Icon, label, href, color, desc }) => (
            <Link key={href} href={href}>
              <div className="p-4 rounded-xl border border-[#1a1a1a] bg-[#0d0d0d] hover:border-[#2a2a2a] hover:bg-[#111] transition-all cursor-pointer group">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center mb-3" style={{ background: `${color}15` }}>
                  <Icon size={16} style={{ color }} />
                </div>
                <div className="text-[13px] font-medium text-[#d0d0d0] group-hover:text-[#f0f0f0] transition-colors">{label}</div>
                <div className="text-[11px] text-[#444] mt-0.5">{desc}</div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Recent Chats */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-[12px] text-[#555] uppercase tracking-wider font-medium">Recent chats</h2>
            <Link href="/chat">
              <button className="flex items-center gap-1 text-[11px] text-[#444] hover:text-[#888] transition-colors">
                <Plus size={11} /> New
              </button>
            </Link>
          </div>
          <div className="space-y-1">
            {chatsLoading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="skeleton h-10 rounded-lg" />
              ))
            ) : recentChats.length === 0 ? (
              <div className="p-6 rounded-xl border border-[#1a1a1a] border-dashed text-center">
                <MessageSquare size={20} className="text-[#333] mx-auto mb-2" />
                <p className="text-[12px] text-[#444]">No chats yet</p>
                <Link href="/chat">
                  <button className="mt-2 text-[11px] text-[#3b82f6] hover:underline">Start a chat</button>
                </Link>
              </div>
            ) : (
              recentChats.map((chat: any) => (
                <Link key={chat.id} href={`/chat/${chat.id}`}>
                  <div className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-[#111] transition-colors cursor-pointer group">
                    <MessageSquare size={13} className="text-[#444] flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="text-[13px] text-[#aaa] group-hover:text-[#d0d0d0] truncate transition-colors">{chat.title}</div>
                      <div className="text-[11px] text-[#444]">{chat.model}</div>
                    </div>
                    <ArrowRight size={12} className="text-[#333] group-hover:text-[#666] transition-colors" />
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>

        {/* Active Agents */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-[12px] text-[#555] uppercase tracking-wider font-medium">Agents</h2>
            <Link href="/agents">
              <button className="flex items-center gap-1 text-[11px] text-[#444] hover:text-[#888] transition-colors">
                View all <ArrowRight size={11} />
              </button>
            </Link>
          </div>
          <div className="space-y-1">
            {agentsLoading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="skeleton h-12 rounded-lg" />
              ))
            ) : (agentsData?.agents?.length ?? 0) === 0 ? (
              <div className="p-6 rounded-xl border border-[#1a1a1a] border-dashed text-center">
                <Bot size={20} className="text-[#333] mx-auto mb-2" />
                <p className="text-[12px] text-[#444]">No agents yet</p>
                <Link href="/agents">
                  <button className="mt-2 text-[11px] text-[#8b5cf6] hover:underline">Create an agent</button>
                </Link>
              </div>
            ) : (
              agentsData?.agents?.slice(0, 5).map((agent: any) => (
                <Link key={agent.id} href={`/agents/${agent.id}`}>
                  <div className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-[#111] transition-colors cursor-pointer group">
                    <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#8b5cf6] to-[#3b82f6] flex items-center justify-center flex-shrink-0">
                      <Bot size={12} className="text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-[13px] text-[#aaa] group-hover:text-[#d0d0d0] truncate transition-colors">{agent.name}</div>
                      <div className="text-[11px] text-[#444]">{agent.model}</div>
                    </div>
                    <ArrowRight size={12} className="text-[#333] group-hover:text-[#666] transition-colors" />
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
