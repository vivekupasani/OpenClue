import { Hono } from "hono";
import { db } from "../database";
import * as schema from "../database/schema";
import { eq, and, desc } from "drizzle-orm";
import { requireAuth } from "../middleware/auth";

export const chatsRoutes = new Hono()
  .get("/", requireAuth, async (c) => {
    const user = c.get("user")!;
    const allChats = await db
      .select()
      .from(schema.chats)
      .where(eq(schema.chats.userId, user.id))
      .orderBy(desc(schema.chats.updatedAt));
    return c.json({ chats: allChats }, 200);
  })
  .post("/", requireAuth, async (c) => {
    const user = c.get("user")!;
    const body = await c.req.json();
    const [chat] = await db.insert(schema.chats).values({
      userId: user.id,
      title: body.title ?? "New Chat",
      model: body.model ?? "anthropic/claude-sonnet-4.6",
      systemPrompt: body.systemPrompt,
      agentId: body.agentId,
    }).returning();
    return c.json({ chat }, 201);
  })
  .get("/:id", requireAuth, async (c) => {
    const user = c.get("user")!;
    const [chat] = await db.select().from(schema.chats)
      .where(and(eq(schema.chats.id, c.req.param("id")), eq(schema.chats.userId, user.id)));
    if (!chat) return c.json({ message: "Not found" }, 404);
    return c.json({ chat }, 200);
  })
  .put("/:id", requireAuth, async (c) => {
    const user = c.get("user")!;
    const body = await c.req.json();
    const [chat] = await db.update(schema.chats)
      .set({ ...body, updatedAt: new Date() })
      .where(and(eq(schema.chats.id, c.req.param("id")), eq(schema.chats.userId, user.id)))
      .returning();
    return c.json({ chat }, 200);
  })
  .delete("/:id", requireAuth, async (c) => {
    const user = c.get("user")!;
    await db.delete(schema.chats)
      .where(and(eq(schema.chats.id, c.req.param("id")), eq(schema.chats.userId, user.id)));
    await db.delete(schema.messages).where(eq(schema.messages.chatId, c.req.param("id")));
    return c.json({ success: true }, 200);
  })
  .get("/:id/messages", requireAuth, async (c) => {
    const user = c.get("user")!;
    const [chat] = await db.select().from(schema.chats)
      .where(and(eq(schema.chats.id, c.req.param("id")), eq(schema.chats.userId, user.id)));
    if (!chat) return c.json({ message: "Not found" }, 404);
    const msgs = await db.select().from(schema.messages)
      .where(eq(schema.messages.chatId, c.req.param("id")));
    return c.json({ messages: msgs }, 200);
  })
  .post("/:id/messages", requireAuth, async (c) => {
    const body = await c.req.json();
    const [msg] = await db.insert(schema.messages).values({
      chatId: c.req.param("id"),
      role: body.role,
      content: body.content,
      toolCalls: body.toolCalls ? JSON.stringify(body.toolCalls) : null,
    }).returning();
    return c.json({ message: msg }, 201);
  });
