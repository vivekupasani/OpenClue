import { sqliteTable, text, integer, blob } from "drizzle-orm/sqlite-core";

export * from "./auth-schema";

// ─── Chats ───────────────────────────────────────────────────────────────────

export const chats = sqliteTable("chats", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  userId: text("user_id").notNull(),
  title: text("title").notNull().default("New Chat"),
  model: text("model").notNull().default("anthropic/claude-sonnet-4.6"),
  systemPrompt: text("system_prompt"),
  agentId: text("agent_id"),
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
});

export const messages = sqliteTable("messages", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  chatId: text("chat_id").notNull(),
  role: text("role").notNull(), // 'user' | 'assistant' | 'system' | 'tool'
  content: text("content").notNull(),
  toolCalls: text("tool_calls"), // JSON
  metadata: text("metadata"), // JSON
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
});

// ─── Agents ──────────────────────────────────────────────────────────────────

export const agents = sqliteTable("agents", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  userId: text("user_id").notNull(),
  name: text("name").notNull(),
  description: text("description"),
  systemPrompt: text("system_prompt"),
  model: text("model").notNull().default("anthropic/claude-sonnet-4.6"),
  tools: text("tools").notNull().default("[]"), // JSON array of tool IDs
  memory: text("memory"), // JSON
  isPublic: integer("is_public", { mode: "boolean" }).default(false),
  category: text("category").default("general"),
  avatar: text("avatar"),
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
});

// ─── Workflows ───────────────────────────────────────────────────────────────

export const workflows = sqliteTable("workflows", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  userId: text("user_id").notNull(),
  name: text("name").notNull(),
  description: text("description"),
  trigger: text("trigger").notNull().default("{}"), // JSON
  steps: text("steps").notNull().default("[]"), // JSON
  status: text("status").notNull().default("draft"), // draft | active | paused
  lastRunAt: integer("last_run_at", { mode: "timestamp" }),
  runCount: integer("run_count").default(0),
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
});

export const workflowRuns = sqliteTable("workflow_runs", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  workflowId: text("workflow_id").notNull(),
  userId: text("user_id").notNull(),
  status: text("status").notNull().default("running"), // running | success | failed | waiting
  logs: text("logs").default("[]"), // JSON
  startedAt: integer("started_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
  completedAt: integer("completed_at", { mode: "timestamp" }),
});

// ─── Integrations ────────────────────────────────────────────────────────────

export const integrations = sqliteTable("integrations", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  userId: text("user_id").notNull(),
  provider: text("provider").notNull(), // gmail | slack | github | notion | etc
  name: text("name").notNull(),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  scopes: text("scopes").default("[]"), // JSON
  metadata: text("metadata").default("{}"), // JSON (account info, workspace, etc)
  status: text("status").notNull().default("active"), // active | expired | error
  expiresAt: integer("expires_at", { mode: "timestamp" }),
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
});

// ─── Knowledge Base ──────────────────────────────────────────────────────────

export const knowledgeBases = sqliteTable("knowledge_bases", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  userId: text("user_id").notNull(),
  name: text("name").notNull(),
  description: text("description"),
  documentCount: integer("document_count").default(0),
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
});

export const documents = sqliteTable("documents", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  kbId: text("kb_id").notNull(),
  userId: text("user_id").notNull(),
  name: text("name").notNull(),
  type: text("type").notNull().default("text"), // text | pdf | url | notion
  content: text("content"),
  url: text("url"),
  size: integer("size").default(0),
  status: text("status").notNull().default("processing"), // processing | ready | error
  metadata: text("metadata").default("{}"), // JSON
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
});

// ─── API Keys ─────────────────────────────────────────────────────────────────

export const apiKeys = sqliteTable("api_keys", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  userId: text("user_id").notNull(),
  name: text("name").notNull(),
  key: text("key").notNull().unique(),
  permissions: text("permissions").default("[]"), // JSON
  lastUsedAt: integer("last_used_at", { mode: "timestamp" }),
  expiresAt: integer("expires_at", { mode: "timestamp" }),
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
});

// ─── Research ────────────────────────────────────────────────────────────────

export const researchSessions = sqliteTable("research_sessions", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  userId: text("user_id").notNull(),
  query: text("query").notNull(),
  sources: text("sources").default("[]"), // JSON
  results: text("results").default("{}"), // JSON
  summary: text("summary"),
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
});

// ─── Activity Log ─────────────────────────────────────────────────────────────

export const activityLogs = sqliteTable("activity_logs", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  userId: text("user_id").notNull(),
  action: text("action").notNull(),
  resource: text("resource").notNull(),
  resourceId: text("resource_id"),
  metadata: text("metadata").default("{}"),
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
});
