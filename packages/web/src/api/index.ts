import { Hono } from "hono";
import { cors } from "hono/cors";
import { createAgentUIStreamResponse } from "ai";
import { auth } from "./auth";
import { authMiddleware } from "./middleware/auth";
import { createAgent } from "./agent";
import { chatsRoutes } from "./routes/chats";
import { agentsRoutes } from "./routes/agents";
import { workflowsRoutes } from "./routes/workflows";
import { integrationsRoutes } from "./routes/integrations";
import { knowledgeRoutes } from "./routes/knowledge";
import { researchRoutes } from "./routes/research";
import { apiKeysRoutes } from "./routes/api-keys";
import { db } from "./database";
import * as schema from "./database/schema";
import { eq, desc } from "drizzle-orm";

const app = new Hono()
  .use(cors({ origin: "*" }))
  // Auth handler — must be before basePath
  .on(["GET", "POST"], "/api/auth/*", (c) => auth.handler(c.req.raw))
  .basePath("api")
  .use("*", authMiddleware)

  // ─── Health ──────────────────────────────────────────────────────────────
  .get("/health", (c) => c.json({ status: "ok", version: "1.0.0" }, 200))

  // ─── AI Chat (streaming) ─────────────────────────────────────────────────
  .post("/agent/messages", async (c) => {
    const body = await c.req.json();
    const { messages, model, systemPrompt, tools } = body;
    const agent = createAgent({ model, systemPrompt, tools });
    return createAgentUIStreamResponse({ agent, uiMessages: messages });
  })

  // ─── Chats ───────────────────────────────────────────────────────────────
  .route("/chats", chatsRoutes)

  // ─── Agents ──────────────────────────────────────────────────────────────
  .route("/agents", agentsRoutes)

  // ─── Workflows ───────────────────────────────────────────────────────────
  .route("/workflows", workflowsRoutes)

  // ─── Integrations ────────────────────────────────────────────────────────
  .route("/integrations", integrationsRoutes)

  // ─── Knowledge Base ──────────────────────────────────────────────────────
  .route("/knowledge", knowledgeRoutes)

  // ─── Research ────────────────────────────────────────────────────────────
  .route("/research", researchRoutes)

  // ─── API Keys ─────────────────────────────────────────────────────────────
  .route("/api-keys", apiKeysRoutes)

  // ─── Activity Log ────────────────────────────────────────────────────────
  .get("/activity", async (c) => {
    const user = c.get("user");
    if (!user) return c.json({ message: "Unauthorized" }, 401);
    const logs = await db.select().from(schema.activityLogs)
      .where(eq(schema.activityLogs.userId, user.id))
      .orderBy(desc(schema.activityLogs.createdAt))
      .limit(50);
    return c.json({ logs }, 200);
  })

  // ─── User Profile ────────────────────────────────────────────────────────
  .get("/me", async (c) => {
    const user = c.get("user");
    if (!user) return c.json({ message: "Unauthorized" }, 401);
    return c.json({ user }, 200);
  });

export type AppType = typeof app;
export default app;
