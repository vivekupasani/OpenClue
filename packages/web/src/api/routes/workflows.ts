import { Hono } from "hono";
import { db } from "../database";
import * as schema from "../database/schema";
import { eq, and, desc } from "drizzle-orm";
import { requireAuth } from "../middleware/auth";

export const workflowsRoutes = new Hono()
  .get("/", requireAuth, async (c) => {
    const user = c.get("user")!;
    const all = await db.select().from(schema.workflows)
      .where(eq(schema.workflows.userId, user.id))
      .orderBy(desc(schema.workflows.updatedAt));
    return c.json({ workflows: all }, 200);
  })
  .post("/", requireAuth, async (c) => {
    const user = c.get("user")!;
    const body = await c.req.json();
    const [wf] = await db.insert(schema.workflows).values({
      userId: user.id,
      name: body.name,
      description: body.description,
      trigger: JSON.stringify(body.trigger ?? {}),
      steps: JSON.stringify(body.steps ?? []),
      status: "draft",
    }).returning();
    return c.json({ workflow: wf }, 201);
  })
  .get("/:id", requireAuth, async (c) => {
    const user = c.get("user")!;
    const [wf] = await db.select().from(schema.workflows)
      .where(and(eq(schema.workflows.id, c.req.param("id")), eq(schema.workflows.userId, user.id)));
    if (!wf) return c.json({ message: "Not found" }, 404);
    return c.json({ workflow: wf }, 200);
  })
  .put("/:id", requireAuth, async (c) => {
    const user = c.get("user")!;
    const body = await c.req.json();
    const update: any = { ...body, updatedAt: new Date() };
    if (body.trigger) update.trigger = JSON.stringify(body.trigger);
    if (body.steps) update.steps = JSON.stringify(body.steps);
    const [wf] = await db.update(schema.workflows).set(update)
      .where(and(eq(schema.workflows.id, c.req.param("id")), eq(schema.workflows.userId, user.id)))
      .returning();
    return c.json({ workflow: wf }, 200);
  })
  .delete("/:id", requireAuth, async (c) => {
    const user = c.get("user")!;
    await db.delete(schema.workflows)
      .where(and(eq(schema.workflows.id, c.req.param("id")), eq(schema.workflows.userId, user.id)));
    return c.json({ success: true }, 200);
  })
  .post("/:id/run", requireAuth, async (c) => {
    const user = c.get("user")!;
    const [wf] = await db.select().from(schema.workflows)
      .where(and(eq(schema.workflows.id, c.req.param("id")), eq(schema.workflows.userId, user.id)));
    if (!wf) return c.json({ message: "Not found" }, 404);
    const [run] = await db.insert(schema.workflowRuns).values({
      workflowId: wf.id,
      userId: user.id,
      status: "running",
      logs: JSON.stringify([{ ts: new Date().toISOString(), message: "Workflow started" }]),
    }).returning();
    // Update run count
    await db.update(schema.workflows).set({
      runCount: (wf.runCount ?? 0) + 1,
      lastRunAt: new Date(),
    }).where(eq(schema.workflows.id, wf.id));
    return c.json({ run }, 200);
  });
