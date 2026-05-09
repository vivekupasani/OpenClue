import { useState } from "react";
import { Link, useLocation } from "wouter";
import { authClient } from "../lib/auth";
import { Eye, EyeOff, ArrowRight, Check } from "lucide-react";

export default function SignUpPage() {
  const [, navigate] = useLocation();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const result = await authClient.signUp.email({ name, email, password });
      if (result.error) throw new Error(result.error.message);
      navigate("/dashboard");
    } catch (err: any) {
      setError(err.message ?? "Sign up failed");
    } finally {
      setLoading(false);
    }
  };

  const perks = ["Free tier — no credit card", "100 messages/month", "3 custom agents", "2 workflows"];

  return (
    <div className="min-h-screen flex items-center justify-center px-4" style={{ background: "#0a0a0a" }}>
      <div className="w-full max-w-[360px] animate-fade-in">
        {/* Logo */}
        <div className="flex items-center justify-center gap-2 mb-10">
          <div className="w-7 h-7 rounded-md bg-[#3b82f6] flex items-center justify-center">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
              <path d="M12 2L4 7v5c0 5.5 3.5 10.7 8 12 4.5-1.3 8-6.5 8-12V7L12 2z" fill="white" opacity="0.9"/>
              <path d="M9 12l2 2 4-4" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <span className="font-semibold text-[15px] text-[#f0f0f0]">OpenClaw</span>
        </div>

        <h1 className="text-xl font-semibold text-[#f0f0f0] text-center mb-1">Create your workspace</h1>
        <p className="text-[13px] text-[#555] text-center mb-8">Start for free, no credit card required</p>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-[12px] text-[#666] mb-1.5">Name</label>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="Your name"
              required
              className="w-full px-3 py-2.5 rounded-md border border-[#1e1e1e] bg-[#111] text-[#f0f0f0] text-sm placeholder-[#333] focus:border-[#3b82f6] focus:outline-none transition-colors"
            />
          </div>
          <div>
            <label className="block text-[12px] text-[#666] mb-1.5">Email</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="you@company.com"
              required
              className="w-full px-3 py-2.5 rounded-md border border-[#1e1e1e] bg-[#111] text-[#f0f0f0] text-sm placeholder-[#333] focus:border-[#3b82f6] focus:outline-none transition-colors"
            />
          </div>
          <div>
            <label className="block text-[12px] text-[#666] mb-1.5">Password</label>
            <div className="relative">
              <input
                type={showPw ? "text" : "password"}
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Min 8 characters"
                required
                minLength={8}
                className="w-full px-3 py-2.5 rounded-md border border-[#1e1e1e] bg-[#111] text-[#f0f0f0] text-sm placeholder-[#333] focus:border-[#3b82f6] focus:outline-none transition-colors pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPw(v => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#444] hover:text-[#888] transition-colors"
              >
                {showPw ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            </div>
          </div>

          {error && (
            <div className="px-3 py-2 rounded-md bg-[#1a0505] border border-[#3a0a0a] text-[#ef4444] text-[12px]">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 bg-[#3b82f6] hover:bg-[#2563eb] disabled:opacity-50 disabled:cursor-not-allowed text-white py-2.5 rounded-md text-sm font-medium transition-colors mt-1"
          >
            {loading ? (
              <div className="w-4 h-4 border border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>Create workspace <ArrowRight size={14} /></>
            )}
          </button>
        </form>

        <div className="mt-5 space-y-1.5">
          {perks.map(p => (
            <div key={p} className="flex items-center gap-2 text-[11px] text-[#444]">
              <Check size={11} className="text-[#22c55e]" />
              <span>{p}</span>
            </div>
          ))}
        </div>

        <p className="text-center text-[12px] text-[#444] mt-6">
          Already have an account?{" "}
          <Link href="/sign-in">
            <span className="text-[#3b82f6] hover:underline cursor-pointer">Sign in</span>
          </Link>
        </p>
      </div>
    </div>
  );
}
