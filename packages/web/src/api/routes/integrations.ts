import { Hono } from "hono";
import { db } from "../database";
import * as schema from "../database/schema";
import { eq, and, desc } from "drizzle-orm";
import { requireAuth } from "../middleware/auth";

// Integration catalog — all supported connectors
export const INTEGRATION_CATALOG = [
  { id: "gmail", name: "Gmail", description: "Send and read emails", category: "communication", icon: "mail", color: "#ea4335" },
  { id: "slack", name: "Slack", description: "Team messaging and notifications", category: "communication", icon: "message-square", color: "#4a154b" },
  { id: "github", name: "GitHub", description: "Code repositories and issues", category: "development", icon: "github", color: "#24292e" },
  { id: "notion", name: "Notion", description: "Notes, docs, and databases", category: "productivity", icon: "file-text", color: "#000000" },
  { id: "google-drive", name: "Google Drive", description: "Files and documents", category: "productivity", icon: "hard-drive", color: "#0f9d58" },
  { id: "discord", name: "Discord", description: "Community and team chat", category: "communication", icon: "headphones", color: "#5865f2" },
  { id: "linear", name: "Linear", description: "Issue tracking and roadmaps", category: "development", icon: "zap", color: "#5e6ad2" },
  { id: "jira", name: "Jira", description: "Project and issue management", category: "development", icon: "layout", color: "#0052cc" },
  { id: "hubspot", name: "HubSpot", description: "CRM and marketing", category: "business", icon: "trending-up", color: "#ff7a59" },
  { id: "postgresql", name: "PostgreSQL", description: "Relational database queries", category: "data", icon: "database", color: "#336791" },
  { id: "supabase", name: "Supabase", description: "Backend as a service", category: "data", icon: "server", color: "#3ecf8e" },
];

export const integrationsRoutes = new Hono()
  .get("/catalog", async (c) => {
    return c.json({ catalog: INTEGRATION_CATALOG }, 200);
  })
  .get("/", requireAuth, async (c) => {
    const user = c.get("user")!;
    const all = await db.select().from(schema.integrations)
      .where(eq(schema.integrations.userId, user.id))
      .orderBy(desc(schema.integrations.createdAt));
    return c.json({ integrations: all }, 200);
  })
  .post("/", requireAuth, async (c) => {
    const user = c.get("user")!;
    const body = await c.req.json();
    const catalogItem = INTEGRATION_CATALOG.find(i => i.id === body.provider);
    const [integration] = await db.insert(schema.integrations).values({
      userId: user.id,
      provider: body.provider,
      name: catalogItem?.name ?? body.provider,
      accessToken: body.accessToken,
      refreshToken: body.refreshToken,
      scopes: JSON.stringify(body.scopes ?? []),
      metadata: JSON.stringify(body.metadata ?? {}),
      status: "active",
    }).returning();
    return c.json({ integration }, 201);
  })
  .delete("/:id", requireAuth, async (c) => {
    const user = c.get("user")!;
    await db.delete(schema.integrations)
      .where(and(eq(schema.integrations.id, c.req.param("id")), eq(schema.integrations.userId, user.id)));
    return c.json({ success: true }, 200);
  });
