import { Link } from "wouter";
import {
  MessageSquare, Bot, Zap, Plug, BookOpen, Search,
  ArrowRight, Github, Star, Check, ChevronRight,
  Sparkles, Shield, Globe, Database, Code2, Layers
} from "lucide-react";

const features = [
  {
    icon: MessageSquare,
    title: "AI Chat",
    description: "Streaming responses with multi-model support, code highlighting, file uploads, and memory. Like ChatGPT, but smarter.",
    color: "#3b82f6",
  },
  {
    icon: Bot,
    title: "Custom Agents",
    description: "Build autonomous agents with system prompts, tool access, long-term memory, and multi-step reasoning.",
    color: "#8b5cf6",
  },
  {
    icon: Zap,
    title: "Workflow Automation",
    description: "Visual workflow builder with triggers, actions, AI logic, webhooks, and human approval steps.",
    color: "#f59e0b",
  },
  {
    icon: Plug,
    title: "Integrations",
    description: "Connect Gmail, Slack, GitHub, Notion, Linear, Jira, HubSpot, PostgreSQL, and more via OAuth.",
    color: "#22c55e",
  },
  {
    icon: Search,
    title: "Research Engine",
    description: "Search the web, academic papers, Reddit, YouTube, and PDFs. Deep research mode with citations.",
    color: "#06b6d4",
  },
  {
    icon: BookOpen,
    title: "Knowledge Base",
    description: "Upload documents, build RAG pipelines, semantic search across your private knowledge.",
    color: "#ec4899",
  },
];

const stats = [
  { label: "Models supported", value: "10+" },
  { label: "Integrations", value: "11+" },
  { label: "API endpoints", value: "30+" },
  { label: "Latency", value: "<100ms" },
];

const plans = [
  {
    name: "Free",
    price: 0,
    desc: "For individuals exploring AI workflows",
    features: ["100 messages/month", "3 custom agents", "2 workflows", "5 integrations", "1 knowledge base"],
  },
  {
    name: "Pro",
    price: 20,
    desc: "For power users and professionals",
    features: ["1,000 messages/month", "Unlimited agents", "Unlimited workflows", "All integrations", "10 knowledge bases", "API access", "Priority support"],
    highlighted: true,
  },
  {
    name: "Team",
    price: 79,
    desc: "For teams building with AI",
    features: ["Everything in Pro", "5 seats included", "Shared workspaces", "Role-based access", "Activity logs", "Custom integrations", "Dedicated support"],
  },
];

const integrationLogos = [
  { name: "Gmail", color: "#ea4335" },
  { name: "Slack", color: "#4a154b" },
  { name: "GitHub", color: "#e6e6e6" },
  { name: "Notion", color: "#e6e6e6" },
  { name: "Linear", color: "#5e6ad2" },
  { name: "Jira", color: "#0052cc" },
  { name: "Discord", color: "#5865f2" },
  { name: "Supabase", color: "#3ecf8e" },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen" style={{ background: "#0a0a0a" }}>
      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-8 h-14 border-b border-[#1a1a1a]" style={{ background: "rgba(10,10,10,0.9)", backdropFilter: "blur(12px)" }}>
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-md bg-[#3b82f6] flex items-center justify-center">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
              <path d="M12 2L4 7v5c0 5.5 3.5 10.7 8 12 4.5-1.3 8-6.5 8-12V7L12 2z" fill="white" opacity="0.9"/>
              <path d="M9 12l2 2 4-4" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <span className="font-semibold text-[14px] text-[#f0f0f0] tracking-tight">OpenClaw</span>
        </div>
        <div className="hidden md:flex items-center gap-6">
          {["Features", "Integrations", "Pricing", "Docs"].map(item => (
            <a key={item} href={`#${item.toLowerCase()}`} className="text-[13px] text-[#666] hover:text-[#aaa] transition-colors">{item}</a>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <Link href="/sign-in">
            <button className="text-[13px] text-[#888] hover:text-[#f0f0f0] transition-colors">Sign in</button>
          </Link>
          <Link href="/sign-up">
            <button className="flex items-center gap-1.5 text-[13px] bg-[#3b82f6] hover:bg-[#2563eb] text-white px-3 py-1.5 rounded-md transition-colors font-medium">
              Get started <ArrowRight size={12} />
            </button>
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative pt-32 pb-24 px-8 overflow-hidden">
        {/* Gradient blobs */}
        <div className="gradient-blob w-[600px] h-[400px] -top-40 -left-20 bg-[#3b82f6]" style={{ position: "absolute", borderRadius: "50%", filter: "blur(120px)", opacity: 0.05 }} />
        <div className="gradient-blob w-[500px] h-[400px] -top-20 right-0 bg-[#8b5cf6]" style={{ position: "absolute", borderRadius: "50%", filter: "blur(120px)", opacity: 0.04 }} />

        <div className="relative max-w-[760px] mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-[#1e1e1e] bg-[#111] text-[#888] text-xs mb-8">
            <Sparkles size={11} className="text-[#3b82f6]" />
            <span>The agentic AI operating system</span>
            <ChevronRight size={11} />
          </div>

          <h1 className="text-5xl md:text-[72px] font-bold text-[#f0f0f0] leading-[1.05] tracking-tight mb-6">
            One workspace.<br />
            <span className="bg-gradient-to-r from-[#3b82f6] to-[#8b5cf6] bg-clip-text text-transparent">
              Every AI capability.
            </span>
          </h1>

          <p className="text-[17px] text-[#666] leading-relaxed max-w-[560px] mx-auto mb-10">
            Chat with AI, build autonomous agents, automate workflows, connect your apps,
            and search across everything — in one minimal, fast workspace.
          </p>

          <div className="flex items-center justify-center gap-3">
            <Link href="/sign-up">
              <button className="flex items-center gap-2 bg-[#3b82f6] hover:bg-[#2563eb] text-white px-5 py-2.5 rounded-md font-medium text-sm transition-colors">
                Start for free <ArrowRight size={14} />
              </button>
            </Link>
            <a href="https://github.com" className="flex items-center gap-2 border border-[#2a2a2a] text-[#888] hover:text-[#ccc] hover:border-[#3a3a3a] px-5 py-2.5 rounded-md text-sm transition-all">
              <Github size={14} /> View on GitHub
            </a>
          </div>

          {/* Stats row */}
          <div className="flex items-center justify-center gap-8 mt-16 pt-10 border-t border-[#141414]">
            {stats.map(({ label, value }) => (
              <div key={label} className="text-center">
                <div className="text-xl font-bold text-[#f0f0f0]">{value}</div>
                <div className="text-xs text-[#555] mt-0.5">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* UI Preview */}
      <section className="px-8 pb-24">
        <div className="max-w-[960px] mx-auto">
          <div className="rounded-xl border border-[#1e1e1e] overflow-hidden" style={{ background: "#0d0d0d" }}>
            {/* Fake titlebar */}
            <div className="flex items-center gap-2 px-4 h-9 border-b border-[#1a1a1a]">
              <div className="w-2.5 h-2.5 rounded-full bg-[#1e1e1e]" />
              <div className="w-2.5 h-2.5 rounded-full bg-[#1e1e1e]" />
              <div className="w-2.5 h-2.5 rounded-full bg-[#1e1e1e]" />
              <div className="flex-1 mx-4">
                <div className="max-w-[240px] mx-auto h-5 rounded-md bg-[#141414] border border-[#1e1e1e] flex items-center justify-center">
                  <span className="text-[10px] text-[#444]">app.openclaw.ai/chat</span>
                </div>
              </div>
            </div>
            {/* Fake UI */}
            <div className="flex h-[440px]">
              {/* Fake sidebar */}
              <div className="w-[200px] border-r border-[#1a1a1a] p-3 flex flex-col gap-1.5">
                {["Dashboard", "Chat", "Agents", "Workflows", "Integrations"].map((item, i) => (
                  <div key={item} className={`h-7 rounded-md flex items-center px-2.5 gap-2 ${i === 1 ? "bg-[#1a1a1a]" : ""}`}>
                    <div className={`w-3 h-3 rounded-sm ${i === 1 ? "bg-[#3b82f6]" : "bg-[#1e1e1e]"}`} />
                    <div className={`h-2 rounded ${i === 1 ? "bg-[#3a3a3a] w-8" : "bg-[#1a1a1a] w-12"}`} />
                  </div>
                ))}
              </div>
              {/* Fake chat */}
              <div className="flex-1 flex flex-col p-6 gap-4">
                <div className="flex gap-3">
                  <div className="w-6 h-6 rounded-full bg-[#1e1e1e] flex-shrink-0 mt-0.5" />
                  <div className="space-y-2 flex-1">
                    <div className="h-3 bg-[#1a1a1a] rounded w-3/4" />
                    <div className="h-3 bg-[#1a1a1a] rounded w-1/2" />
                  </div>
                </div>
                <div className="flex gap-3 justify-end">
                  <div className="bg-[#1d2d4a] rounded-xl px-4 py-3 max-w-[280px] space-y-1.5">
                    <div className="h-2.5 bg-[#2a4a7a] rounded w-full" />
                    <div className="h-2.5 bg-[#2a4a7a] rounded w-2/3" />
                  </div>
                </div>
                <div className="flex gap-3">
                  <div className="w-6 h-6 rounded-full bg-gradient-to-br from-[#3b82f6] to-[#8b5cf6] flex-shrink-0 mt-0.5 flex items-center justify-center">
                    <div className="w-2 h-2 rounded-sm bg-white opacity-80" />
                  </div>
                  <div className="space-y-2 flex-1">
                    <div className="h-3 bg-[#1a1a1a] rounded w-full" />
                    <div className="h-3 bg-[#1a1a1a] rounded w-4/5" />
                    <div className="h-3 bg-[#1a1a1a] rounded w-3/5" />
                    <div className="mt-3 h-20 bg-[#111] border border-[#1e1e1e] rounded-lg" />
                  </div>
                </div>
                {/* Input */}
                <div className="mt-auto flex items-center gap-2 border border-[#1e1e1e] rounded-xl px-4 py-2.5 bg-[#111]">
                  <div className="flex-1 h-4 bg-[#1a1a1a] rounded" />
                  <div className="w-7 h-7 rounded-lg bg-[#3b82f6] flex items-center justify-center">
                    <div className="w-3 h-3 border-r-2 border-t-2 border-white" style={{ transform: "rotate(45deg)", marginLeft: "2px" }} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="px-8 pb-24">
        <div className="max-w-[960px] mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-[#f0f0f0] tracking-tight mb-3">
              Everything you need to build with AI
            </h2>
            <p className="text-[#555] text-base max-w-lg mx-auto">
              A complete AI operating system — not just a chat interface.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {features.map(({ icon: Icon, title, description, color }) => (
              <div key={title} className="p-5 rounded-xl border border-[#1a1a1a] bg-[#0d0d0d] hover:border-[#2a2a2a] transition-colors group">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center mb-4" style={{ background: `${color}15` }}>
                  <Icon size={16} style={{ color }} />
                </div>
                <h3 className="text-[14px] font-semibold text-[#e0e0e0] mb-2">{title}</h3>
                <p className="text-[13px] text-[#555] leading-relaxed">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Integrations */}
      <section id="integrations" className="px-8 pb-24">
        <div className="max-w-[960px] mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-[#f0f0f0] tracking-tight mb-3">
              Connect everything
            </h2>
            <p className="text-[#555] text-base">OAuth-powered integrations with your favorite tools</p>
          </div>
          <div className="flex flex-wrap gap-3 justify-center">
            {integrationLogos.map(({ name, color }) => (
              <div key={name} className="flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#1e1e1e] bg-[#0d0d0d] hover:border-[#2a2a2a] transition-colors">
                <div className="w-2 h-2 rounded-full" style={{ background: color }} />
                <span className="text-[13px] text-[#888]">{name}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="px-8 pb-24">
        <div className="max-w-[960px] mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-[#f0f0f0] tracking-tight mb-3">Simple pricing</h2>
            <p className="text-[#555] text-base">Start free, scale when you need to.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {plans.map(({ name, price, desc, features: f, highlighted }) => (
              <div
                key={name}
                className={`p-6 rounded-xl border transition-colors relative ${
                  highlighted
                    ? "border-[#3b82f6] bg-[#0d1a2e]"
                    : "border-[#1e1e1e] bg-[#0d0d0d]"
                }`}
              >
                {highlighted && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-[#3b82f6] text-white text-xs font-medium">Most popular</div>
                )}
                <div className="mb-4">
                  <div className="text-sm text-[#888] mb-1">{name}</div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-bold text-[#f0f0f0]">${price}</span>
                    {price > 0 && <span className="text-[#555] text-sm">/mo</span>}
                  </div>
                  <p className="text-[12px] text-[#555] mt-1">{desc}</p>
                </div>
                <ul className="space-y-2 mb-6">
                  {f.map(feat => (
                    <li key={feat} className="flex items-center gap-2 text-[13px] text-[#888]">
                      <Check size={13} className="text-[#3b82f6] flex-shrink-0" />
                      {feat}
                    </li>
                  ))}
                </ul>
                <Link href="/sign-up">
                  <button className={`w-full py-2 rounded-md text-sm font-medium transition-colors ${
                    highlighted
                      ? "bg-[#3b82f6] hover:bg-[#2563eb] text-white"
                      : "border border-[#2a2a2a] text-[#888] hover:text-[#ccc] hover:border-[#3a3a3a]"
                  }`}>
                    Get started
                  </button>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-8 pb-24">
        <div className="max-w-[960px] mx-auto">
          <div className="text-center p-16 rounded-2xl border border-[#1e1e1e] bg-[#0d0d0d] relative overflow-hidden">
            <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at center top, rgba(59,130,246,0.05) 0%, transparent 70%)" }} />
            <h2 className="relative text-3xl md:text-4xl font-bold text-[#f0f0f0] tracking-tight mb-4">
              Start building with OpenClaw
            </h2>
            <p className="relative text-[#555] text-base mb-8">No credit card required. Free tier available.</p>
            <Link href="/sign-up">
              <button className="relative flex items-center gap-2 bg-[#3b82f6] hover:bg-[#2563eb] text-white px-6 py-3 rounded-md font-medium text-sm transition-colors mx-auto">
                Get started for free <ArrowRight size={14} />
              </button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="px-8 py-8 border-t border-[#141414]">
        <div className="max-w-[960px] mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded-md bg-[#3b82f6] flex items-center justify-center">
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none">
                <path d="M12 2L4 7v5c0 5.5 3.5 10.7 8 12 4.5-1.3 8-6.5 8-12V7L12 2z" fill="white" opacity="0.9"/>
              </svg>
            </div>
            <span className="text-[13px] text-[#444]">OpenClaw © 2025</span>
          </div>
          <div className="flex items-center gap-6">
            {["Privacy", "Terms", "Docs", "Status"].map(item => (
              <a key={item} href="#" className="text-[12px] text-[#444] hover:text-[#888] transition-colors">{item}</a>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
