import { Hono } from "hono";
import { db } from "../database";
import * as schema from "../database/schema";
import { eq, and, desc, or } from "drizzle-orm";
import { requireAuth } from "../middleware/auth";

export const agentsRoutes = new Hono()
  .get("/", requireAuth, async (c) => {
    const user = c.get("user")!;
    const allAgents = await db.select().from(schema.agents)
      .where(or(eq(schema.agents.userId, user.id), eq(schema.agents.isPublic, true)))
      .orderBy(desc(schema.agents.createdAt));
    return c.json({ agents: allAgents }, 200);
  })
  .post("/", requireAuth, async (c) => {
    const user = c.get("user")!;
    const body = await c.req.json();
    const [agent] = await db.insert(schema.agents).values({
      userId: user.id,
      name: body.name,
      description: body.description,
      systemPrompt: body.systemPrompt,
      model: body.model ?? "anthropic/claude-sonnet-4.6",
      tools: JSON.stringify(body.tools ?? []),
      category: body.category ?? "general",
      isPublic: body.isPublic ?? false,
    }).returning();
    return c.json({ agent }, 201);
  })
  .get("/:id", requireAuth, async (c) => {
    const user = c.get("user")!;
    const [agent] = await db.select().from(schema.agents)
      .where(eq(schema.agents.id, c.req.param("id")));
    if (!agent) return c.json({ message: "Not found" }, 404);
    if (agent.userId !== user.id && !agent.isPublic) return c.json({ message: "Forbidden" }, 403);
    return c.json({ agent }, 200);
  })
  .put("/:id", requireAuth, async (c) => {
    const user = c.get("user")!;
    const body = await c.req.json();
    const update: any = { ...body, updatedAt: new Date() };
    if (body.tools) update.tools = JSON.stringify(body.tools);
    const [agent] = await db.update(schema.agents).set(update)
      .where(and(eq(schema.agents.id, c.req.param("id")), eq(schema.agents.userId, user.id)))
      .returning();
    return c.json({ agent }, 200);
  })
  .delete("/:id", requireAuth, async (c) => {
    const user = c.get("user")!;
    await db.delete(schema.agents)
      .where(and(eq(schema.agents.id, c.req.param("id")), eq(schema.agents.userId, user.id)));
    return c.json({ success: true }, 200);
  });
