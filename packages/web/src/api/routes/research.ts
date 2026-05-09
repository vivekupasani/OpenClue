import { Hono } from "hono";
import { db } from "../database";
import * as schema from "../database/schema";
import { eq, desc } from "drizzle-orm";
import { requireAuth } from "../middleware/auth";
import { gateway } from "../agent/gateway";
import { generateText } from "ai";

export const researchRoutes = new Hono()
  .get("/", requireAuth, async (c) => {
    const user = c.get("user")!;
    const sessions = await db.select().from(schema.researchSessions)
      .where(eq(schema.researchSessions.userId, user.id))
      .orderBy(desc(schema.researchSessions.createdAt));
    return c.json({ sessions }, 200);
  })
  .post("/search", requireAuth, async (c) => {
    const user = c.get("user")!;
    const body = await c.req.json();
    const { query, sources = ["web"], mode = "quick" } = body;

    // Simulate multi-source research results
    const mockResults = {
      web: [
        { title: `${query} - Overview`, url: `https://example.com/1`, snippet: `Comprehensive overview of ${query}...`, source: "web" },
        { title: `${query} in 2024`, url: `https://example.com/2`, snippet: `Latest developments in ${query}...`, source: "web" },
        { title: `Best ${query} resources`, url: `https://example.com/3`, snippet: `Curated list of ${query} resources...`, source: "web" },
      ],
      academic: [
        { title: `Research on ${query}`, url: `https://arxiv.org/abs/example`, snippet: `Academic research paper on ${query}...`, source: "academic" },
      ],
      reddit: [
        { title: `r/technology: ${query}`, url: `https://reddit.com/r/technology/example`, snippet: `Community discussion about ${query}...`, source: "reddit" },
      ],
    };

    const results: any[] = [];
    for (const source of sources) {
      if (mockResults[source as keyof typeof mockResults]) {
        results.push(...mockResults[source as keyof typeof mockResults]);
      }
    }

    // Generate AI summary for deep research mode
    let summary: string | undefined;
    if (mode === "deep" && process.env.AI_GATEWAY_BASE_URL) {
      try {
        const { text } = await generateText({
          model: gateway("anthropic/claude-haiku-4.5" as any),
          prompt: `Summarize the following search results about "${query}" in 2-3 paragraphs:\n\n${results.map(r => `${r.title}: ${r.snippet}`).join("\n")}`,
        });
        summary = text;
      } catch (e) {
        summary = `Summary not available — AI gateway not configured.`;
      }
    }

    // Save session
    const [session] = await db.insert(schema.researchSessions).values({
      userId: user.id,
      query,
      sources: JSON.stringify(sources),
      results: JSON.stringify(results),
      summary,
    }).returning();

    return c.json({ session, results, summary }, 200);
  });
