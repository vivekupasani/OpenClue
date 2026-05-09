import { Hono } from "hono";
import { db } from "../database";
import * as schema from "../database/schema";
import { eq, and, desc } from "drizzle-orm";
import { requireAuth } from "../middleware/auth";

export const knowledgeRoutes = new Hono()
  .get("/", requireAuth, async (c) => {
    const user = c.get("user")!;
    const all = await db.select().from(schema.knowledgeBases)
      .where(eq(schema.knowledgeBases.userId, user.id))
      .orderBy(desc(schema.knowledgeBases.updatedAt));
    return c.json({ knowledgeBases: all }, 200);
  })
  .post("/", requireAuth, async (c) => {
    const user = c.get("user")!;
    const body = await c.req.json();
    const [kb] = await db.insert(schema.knowledgeBases).values({
      userId: user.id,
      name: body.name,
      description: body.description,
    }).returning();
    return c.json({ knowledgeBase: kb }, 201);
  })
  .get("/:id", requireAuth, async (c) => {
    const user = c.get("user")!;
    const [kb] = await db.select().from(schema.knowledgeBases)
      .where(and(eq(schema.knowledgeBases.id, c.req.param("id")), eq(schema.knowledgeBases.userId, user.id)));
    if (!kb) return c.json({ message: "Not found" }, 404);
    return c.json({ knowledgeBase: kb }, 200);
  })
  .delete("/:id", requireAuth, async (c) => {
    const user = c.get("user")!;
    await db.delete(schema.knowledgeBases)
      .where(and(eq(schema.knowledgeBases.id, c.req.param("id")), eq(schema.knowledgeBases.userId, user.id)));
    await db.delete(schema.documents).where(eq(schema.documents.kbId, c.req.param("id")));
    return c.json({ success: true }, 200);
  })
  .get("/:id/documents", requireAuth, async (c) => {
    const user = c.get("user")!;
    const docs = await db.select().from(schema.documents)
      .where(and(eq(schema.documents.kbId, c.req.param("id")), eq(schema.documents.userId, user.id)))
      .orderBy(desc(schema.documents.createdAt));
    return c.json({ documents: docs }, 200);
  })
  .post("/:id/documents", requireAuth, async (c) => {
    const user = c.get("user")!;
    const body = await c.req.json();
    const [doc] = await db.insert(schema.documents).values({
      kbId: c.req.param("id"),
      userId: user.id,
      name: body.name,
      type: body.type ?? "text",
      content: body.content,
      url: body.url,
      size: body.size ?? 0,
      status: "processing",
      metadata: JSON.stringify(body.metadata ?? {}),
    }).returning();
    // Simulate processing — in prod, queue to background job
    setTimeout(async () => {
      await db.update(schema.documents).set({ status: "ready" })
        .where(eq(schema.documents.id, doc.id));
      await db.update(schema.knowledgeBases)
        .set({ documentCount: (await db.select().from(schema.documents).where(eq(schema.documents.kbId, c.req.param("id")))).length })
        .where(eq(schema.knowledgeBases.id, c.req.param("id")));
    }, 1500);
    return c.json({ document: doc }, 201);
  })
  .delete("/:id/documents/:docId", requireAuth, async (c) => {
    const user = c.get("user")!;
    await db.delete(schema.documents)
      .where(and(eq(schema.documents.id, c.req.param("docId")), eq(schema.documents.userId, user.id)));
    return c.json({ success: true }, 200);
  });
