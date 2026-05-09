import { Hono } from "hono";
import { db } from "../database";
import * as schema from "../database/schema";
import { eq, and, desc } from "drizzle-orm";
import { requireAuth } from "../middleware/auth";

function generateApiKey(): string {
  const prefix = "oc_";
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let key = prefix;
  for (let i = 0; i < 48; i++) {
    key += chars[Math.floor(Math.random() * chars.length)];
  }
  return key;
}

export const apiKeysRoutes = new Hono()
  .get("/", requireAuth, async (c) => {
    const user = c.get("user")!;
    const keys = await db.select({
      id: schema.apiKeys.id,
      name: schema.apiKeys.name,
      // Mask key — show only prefix
      key: schema.apiKeys.key,
      permissions: schema.apiKeys.permissions,
      lastUsedAt: schema.apiKeys.lastUsedAt,
      createdAt: schema.apiKeys.createdAt,
    }).from(schema.apiKeys)
      .where(eq(schema.apiKeys.userId, user.id))
      .orderBy(desc(schema.apiKeys.createdAt));
    const masked = keys.map(k => ({ ...k, key: k.key.slice(0, 8) + "..." + k.key.slice(-4) }));
    return c.json({ apiKeys: masked }, 200);
  })
  .post("/", requireAuth, async (c) => {
    const user = c.get("user")!;
    const body = await c.req.json();
    const rawKey = generateApiKey();
    const [apiKey] = await db.insert(schema.apiKeys).values({
      userId: user.id,
      name: body.name,
      key: rawKey,
      permissions: JSON.stringify(body.permissions ?? ["read", "write"]),
    }).returning();
    // Return full key ONCE — never again
    return c.json({ apiKey: { ...apiKey, fullKey: rawKey } }, 201);
  })
  .delete("/:id", requireAuth, async (c) => {
    const user = c.get("user")!;
    await db.delete(schema.apiKeys)
      .where(and(eq(schema.apiKeys.id, c.req.param("id")), eq(schema.apiKeys.userId, user.id)));
    return c.json({ success: true }, 200);
  });
