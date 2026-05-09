import { useState, useRef, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useParams, Link, useLocation } from "wouter";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { api } from "../lib/api";
import {
  Send, Plus, MessageSquare, Paperclip, RefreshCw,
  Copy, Check, ChevronDown, Sparkles, Code2, Search,
  FileText, Zap, MoreHorizontal, Trash2, Edit2
} from "lucide-react";

const MODELS = [
  { id: "anthropic/claude-sonnet-4.6", label: "Claude Sonnet 4.6", vendor: "Anthropic" },
  { id: "anthropic/claude-haiku-4.5", label: "Claude Haiku 4.5", vendor: "Anthropic" },
  { id: "openai/gpt-5.4", label: "GPT-5.4", vendor: "OpenAI" },
  { id: "openai/gpt-5.4-mini", label: "GPT-5.4 Mini", vendor: "OpenAI" },
  { id: "google/gemini-3-flash", label: "Gemini 3 Flash", vendor: "Google" },
  { id: "google/gemini-3.1-pro-preview", label: "Gemini 3.1 Pro", vendor: "Google" },
];

const SUGGESTED_PROMPTS = [
  { icon: Code2, text: "Write a Python script to parse CSV files" },
  { icon: Search, text: "Research the latest AI trends in 2025" },
  { icon: FileText, text: "Summarize this document for me" },
  { icon: Zap, text: "Help me automate my daily workflow" },
];

function CodeBlock({ code, lang }: { code: string; lang?: string }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <div className="my-3 rounded-lg border border-[#1e1e1e] overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2 bg-[#111] border-b border-[#1e1e1e]">
        <span className="text-[11px] text-[#555] font-mono">{lang ?? "code"}</span>
        <button onClick={copy} className="text-[#444] hover:text-[#888] transition-colors">
          {copied ? <Check size={12} className="text-[#22c55e]" /> : <Copy size={12} />}
        </button>
      </div>
      <pre className="p-4 overflow-x-auto text-[13px]"><code className="text-[#e2e8f0] font-mono">{code}</code></pre>
    </div>
  );
}

function MessageRenderer({ content }: { content: string }) {
  // Simple markdown-ish renderer
  const parts = content.split(/(```[\s\S]*?```)/g);
  return (
    <div className="prose-dark text-[14px] leading-relaxed">
      {parts.map((part, i) => {
        if (part.startsWith("```")) {
          const lines = part.slice(3, -3).split("\n");
          const lang = lines[0];
          const code = lines.slice(1).join("\n");
          return <CodeBlock key={i} code={code} lang={lang} />;
        }
        return (
          <span key={i} dangerouslySetInnerHTML={{
            __html: part
              .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
              .replace(/\*(.*?)\*/g, '<em>$1</em>')
              .replace(/`(.*?)`/g, '<code>$1</code>')
              .replace(/\n/g, '<br/>')
          }} />
        );
      })}
    </div>
  );
}

function ChatListSidebar() {
  const [, navigate] = useLocation();
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ["chats"],
    queryFn: async () => (await api.chats.$get()).json(),
  });
  const deleteChat = useMutation({
    mutationFn: async (id: string) => (await api.chats[":id"].$delete({ param: { id } })).json(),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["chats"] }),
  });

  return (
    <div className="w-[220px] flex-shrink-0 border-r border-[#1a1a1a] flex flex-col h-full bg-[#0d0d0d]">
      <div className="p-3 border-b border-[#1a1a1a]">
        <button
          onClick={async () => {
            const res = await api.chats.$post({ json: { title: "New Chat" } });
            const data = await res.json();
            qc.invalidateQueries({ queryKey: ["chats"] });
            navigate(`/chat/${(data as any).chat.id}`);
          }}
          className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md bg-[#111] border border-[#1e1e1e] text-[#888] hover:text-[#ccc] hover:border-[#2a2a2a] transition-all text-[12px]"
        >
          <Plus size={12} /> New chat
        </button>
      </div>
      <div className="flex-1 overflow-y-auto p-2 space-y-0.5">
        {isLoading ? (
          Array.from({ length: 6 }).map((_, i) => <div key={i} className="skeleton h-8 rounded-md mb-1" />)
        ) : data?.chats?.length === 0 ? (
          <div className="text-center py-8 text-[#333] text-[12px]">No chats yet</div>
        ) : (
          data?.chats?.map((chat: any) => (
            <Link key={chat.id} href={`/chat/${chat.id}`}>
              <div className="group flex items-center gap-2 px-2.5 py-1.5 rounded-md hover:bg-[#141414] cursor-pointer">
                <MessageSquare size={12} className="text-[#444] flex-shrink-0" />
                <span className="text-[12px] text-[#666] group-hover:text-[#aaa] truncate flex-1 transition-colors">{chat.title}</span>
                <button
                  onClick={e => { e.preventDefault(); e.stopPropagation(); deleteChat.mutate(chat.id); }}
                  className="opacity-0 group-hover:opacity-100 transition-opacity text-[#444] hover:text-[#ef4444] p-0.5"
                >
                  <Trash2 size={11} />
                </button>
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}

export default function ChatPage() {
  const { id } = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const qc = useQueryClient();
  const [model, setModel] = useState(MODELS[0].id);
  const [modelOpen, setModelOpen] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const { messages, sendMessage, status, setMessages } = useChat({
    transport: new DefaultChatTransport({
      api: "/api/agent/messages",
      body: { model },
    }),
  });

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async (text: string) => {
    if (!text.trim()) return;
    // Create chat if needed
    if (!id) {
      const res = await api.chats.$post({ json: { title: text.slice(0, 50) || "New Chat", model } });
      const data = await res.json() as any;
      qc.invalidateQueries({ queryKey: ["chats"] });
      navigate(`/chat/${data.chat.id}`);
    }
    sendMessage({ text });
  };

  const isStreaming = status === "streaming" || status === "submitted";

  return (
    <div className="flex h-full">
      <ChatListSidebar />

      {/* Main chat area */}
      <div className="flex-1 flex flex-col min-h-0">
        {/* Toolbar */}
        <div className="flex items-center justify-between px-5 h-12 border-b border-[#1a1a1a] flex-shrink-0">
          {/* Model selector */}
          <div className="relative">
            <button
              onClick={() => setModelOpen(v => !v)}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-[#1e1e1e] bg-[#111] text-[#888] hover:text-[#ccc] hover:border-[#2a2a2a] transition-all text-[12px]"
            >
              <Sparkles size={11} className="text-[#3b82f6]" />
              {MODELS.find(m => m.id === model)?.label ?? "Select model"}
              <ChevronDown size={11} />
            </button>
            {modelOpen && (
              <div className="absolute top-full mt-1 left-0 w-64 rounded-lg border border-[#2a2a2a] bg-[#111] shadow-2xl z-10 py-1 animate-fade-in">
                {MODELS.map(m => (
                  <button
                    key={m.id}
                    onClick={() => { setModel(m.id); setModelOpen(false); }}
                    className={`w-full flex items-center justify-between px-3 py-2 text-left hover:bg-[#1a1a1a] transition-colors ${model === m.id ? "text-[#3b82f6]" : "text-[#888]"}`}
                  >
                    <span className="text-[13px]">{m.label}</span>
                    <span className="text-[10px] text-[#444]">{m.vendor}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            {id && (
              <button
                onClick={() => { setMessages([]); }}
                className="p-1.5 rounded-md text-[#444] hover:text-[#888] hover:bg-[#141414] transition-all"
                title="Clear chat"
              >
                <RefreshCw size={13} />
              </button>
            )}
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center p-8">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#3b82f6] to-[#8b5cf6] flex items-center justify-center mb-6">
                <Sparkles size={22} className="text-white" />
              </div>
              <h2 className="text-xl font-semibold text-[#d0d0d0] mb-2">How can I help?</h2>
              <p className="text-[13px] text-[#444] mb-8 text-center max-w-[400px]">
                Chat, research, write code, analyze files, or run autonomous tasks.
              </p>
              <div className="grid grid-cols-2 gap-2 w-full max-w-[560px]">
                {SUGGESTED_PROMPTS.map(({ icon: Icon, text }) => (
                  <button
                    key={text}
                    onClick={() => handleSend(text)}
                    className="flex items-start gap-2.5 p-3 rounded-xl border border-[#1a1a1a] bg-[#0d0d0d] hover:border-[#2a2a2a] hover:bg-[#111] text-left transition-all group"
                  >
                    <Icon size={14} className="text-[#444] group-hover:text-[#3b82f6] mt-0.5 transition-colors flex-shrink-0" />
                    <span className="text-[12px] text-[#666] group-hover:text-[#aaa] transition-colors leading-relaxed">{text}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="px-6 py-6 max-w-[780px] mx-auto space-y-6">
              {messages.map((msg, i) => (
                <div key={msg.id ?? i} className={`flex gap-3 ${msg.role === "user" ? "flex-row-reverse" : ""} animate-fade-in`}>
                  {/* Avatar */}
                  {msg.role !== "user" && (
                    <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#3b82f6] to-[#8b5cf6] flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Sparkles size={12} className="text-white" />
                    </div>
                  )}
                  <div className={`max-w-[85%] ${msg.role === "user" ? "ml-auto" : ""}`}>
                    {msg.role === "user" ? (
                      <div className="px-4 py-2.5 rounded-2xl rounded-tr-sm bg-[#1d2d4a] border border-[#2a3f6a] text-[#e0e8f0] text-[14px] leading-relaxed">
                        {msg.parts?.map((part: any, pi: number) => (
                          part.type === "text" ? <span key={pi}>{part.text}</span> : null
                        ))}
                      </div>
                    ) : (
                      <div>
                        {msg.parts?.map((part: any, pi: number) => {
                          if (part.type === "text") {
                            return <MessageRenderer key={pi} content={part.text} />;
                          }
                          if (part.type === "tool-invocation") {
                            return (
                              <div key={pi} className="my-2 px-3 py-2 rounded-lg bg-[#111] border border-[#1e1e1e] text-[12px] text-[#666] flex items-center gap-2">
                                <Zap size={11} className="text-[#f59e0b]" />
                                <span>Calling tool: <span className="font-mono text-[#888]">{part.toolInvocation?.toolName}</span></span>
                              </div>
                            );
                          }
                          return null;
                        })}
                        {/* Streaming cursor */}
                        {isStreaming && i === messages.length - 1 && (
                          <span className="cursor-blink" />
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {isStreaming && messages[messages.length - 1]?.role !== "assistant" && (
                <div className="flex gap-3 animate-fade-in">
                  <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#3b82f6] to-[#8b5cf6] flex items-center justify-center flex-shrink-0">
                    <Sparkles size={12} className="text-white" />
                  </div>
                  <div className="flex items-center gap-1 py-2">
                    {[0, 1, 2].map(i => (
                      <div key={i} className="w-1.5 h-1.5 rounded-full bg-[#333] animate-pulse" style={{ animationDelay: `${i * 0.2}s` }} />
                    ))}
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>
          )}
        </div>

        {/* Input */}
        <div className="p-4 flex-shrink-0 border-t border-[#1a1a1a]">
          <div className="max-w-[780px] mx-auto">
            <ChatInput onSend={handleSend} loading={isStreaming} inputRef={inputRef} />
          </div>
        </div>
      </div>
    </div>
  );
}

function ChatInput({ onSend, loading, inputRef }: { onSend: (t: string) => void; loading: boolean; inputRef: React.RefObject<HTMLTextAreaElement> }) {
  const [value, setValue] = useState("");

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (value.trim() && !loading) {
        onSend(value.trim());
        setValue("");
      }
    }
  };

  const handleSend = () => {
    if (value.trim() && !loading) {
      onSend(value.trim());
      setValue("");
    }
  };

  return (
    <div className="flex items-end gap-2 p-2 rounded-2xl border border-[#1e1e1e] bg-[#111] focus-within:border-[#2a2a2a] transition-colors">
      <button className="p-2 rounded-xl text-[#444] hover:text-[#888] hover:bg-[#1a1a1a] transition-all flex-shrink-0">
        <Paperclip size={15} />
      </button>
      <textarea
        ref={inputRef}
        value={value}
        onChange={e => setValue(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Message OpenClaw..."
        rows={1}
        style={{ resize: "none", minHeight: "36px", maxHeight: "200px" }}
        className="flex-1 bg-transparent text-[14px] text-[#f0f0f0] placeholder-[#333] outline-none py-2 leading-relaxed"
        onInput={e => {
          const t = e.target as HTMLTextAreaElement;
          t.style.height = "auto";
          t.style.height = Math.min(t.scrollHeight, 200) + "px";
        }}
      />
      <button
        onClick={handleSend}
        disabled={!value.trim() || loading}
        className="flex-shrink-0 w-8 h-8 rounded-xl flex items-center justify-center transition-all disabled:opacity-30 disabled:cursor-not-allowed bg-[#3b82f6] hover:bg-[#2563eb] disabled:bg-[#1a1a1a]"
      >
        {loading ? (
          <div className="w-3.5 h-3.5 border border-white/30 border-t-white rounded-full animate-spin" />
        ) : (
          <Send size={13} className="text-white" />
        )}
      </button>
    </div>
  );
}
