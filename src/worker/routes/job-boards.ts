import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";

const app = new Hono<{ Bindings: Env }>();

const CreateJobBoardSchema = z.object({
  name: z.string(),
  description: z.string().optional(),
  baseUrl: z.string(),
  loginUrl: z.string(),
  searchUrl: z.string(),
  postJobUrl: z.string().optional(),
  profileUrlPattern: z.string().optional(),
  email: z.string(),
  password: z.string().optional(),
  isActive: z.boolean().default(true),
  autoScrapeEnabled: z.boolean().default(false),
  scrapeFrequency: z.string().default('daily'),
  scrapeTime: z.string().default('02:00'),
  maxPagesPerScrape: z.number().default(10),
  autoPostEnabled: z.boolean().default(false),
  postFrequency: z.string().default('manual'),
  postTime: z.string().default('09:00'),
  aiOptimizePosts: z.boolean().default(true)
});

const UpdateJobBoardSchema = CreateJobBoardSchema.partial();

// Get all job boards
app.get("/job-boards", async (c) => {
  try {
    const db = c.env.DB;

    const result = await db.prepare(`
      SELECT * FROM job_boards ORDER BY created_at DESC
    `).all();

    const boards = result.results.map((board: any) => ({
      id: board.id,
      name: board.name,
      description: board.description,
      baseUrl: board.base_url,
      loginUrl: board.login_url,
      searchUrl: board.search_url,
      postJobUrl: board.post_job_url,
      profileUrlPattern: board.profile_url_pattern,
      email: board.email,
      password: board.password ? '********' : '', // Mask password
      isActive: board.is_active === 1,
      scraperSettings: board.scraper_settings,
      autoScrapeEnabled: board.auto_scrape_enabled === 1,
      scrapeFrequency: board.scrape_frequency,
      scrapeTime: board.scrape_time,
      lastScrapedAt: board.last_scraped_at,
      nextScrapeAt: board.next_scrape_at,
      maxPagesPerScrape: board.max_pages_per_scrape,
      autoPostEnabled: board.auto_post_enabled === 1,
      postFrequency: board.post_frequency,
      postTime: board.post_time,
      lastPostedAt: board.last_posted_at,
      nextPostAt: board.next_post_at,
      aiOptimizePosts: board.ai_optimize_posts === 1,
      createdAt: board.created_at,
      updatedAt: board.updated_at
    }));

    return c.json({ boards });

  } catch (error: any) {
    console.error("Error fetching job boards:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Get single job board
app.get("/job-boards/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const db = c.env.DB;

    const board = await db.prepare("SELECT * FROM job_boards WHERE id = ?").bind(id).first();

    if (!board) {
      return c.json({ error: "Job board not found" }, 404);
    }

    return c.json({
      board: {
        id: board.id,
        name: board.name,
        description: board.description,
        baseUrl: board.base_url,
        loginUrl: board.login_url,
        searchUrl: board.search_url,
        postJobUrl: board.post_job_url,
        profileUrlPattern: board.profile_url_pattern,
        email: board.email,
        password: board.password ? '********' : '', // Mask password
        isActive: board.is_active === 1,
        scraperSettings: board.scraper_settings,
        autoScrapeEnabled: board.auto_scrape_enabled === 1,
        scrapeFrequency: board.scrape_frequency,
        scrapeTime: board.scrape_time,
        lastScrapedAt: board.last_scraped_at,
        nextScrapeAt: board.next_scrape_at,
        maxPagesPerScrape: board.max_pages_per_scrape,
        autoPostEnabled: board.auto_post_enabled === 1,
        postFrequency: board.post_frequency,
        postTime: board.post_time,
        lastPostedAt: board.last_posted_at,
        nextPostAt: board.next_post_at,
        aiOptimizePosts: board.ai_optimize_posts === 1,
        createdAt: board.created_at,
        updatedAt: board.updated_at
      }
    });

  } catch (error: any) {
    console.error("Error fetching job board:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Create job board
app.post("/job-boards", zValidator("json", CreateJobBoardSchema), async (c) => {
  try {
    const data = c.req.valid("json");
    const db = c.env.DB;

    const result = await db.prepare(`
      INSERT INTO job_boards (
        name, description, base_url, login_url, search_url, post_job_url,
        profile_url_pattern, email, password, is_active,
        auto_scrape_enabled, scrape_frequency, scrape_time, max_pages_per_scrape,
        auto_post_enabled, post_frequency, post_time, ai_optimize_posts,
        created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))
    `).bind(
      data.name,
      data.description || null,
      data.baseUrl,
      data.loginUrl,
      data.searchUrl,
      data.postJobUrl || null,
      data.profileUrlPattern || null,
      data.email,
      data.password || null,
      data.isActive ? 1 : 0,
      data.autoScrapeEnabled ? 1 : 0,
      data.scrapeFrequency,
      data.scrapeTime,
      data.maxPagesPerScrape,
      data.autoPostEnabled ? 1 : 0,
      data.postFrequency,
      data.postTime,
      data.aiOptimizePosts ? 1 : 0
    ).run();

    return c.json({
      success: true,
      boardId: result.meta.last_row_id,
      message: "Job board created successfully"
    }, 201);

  } catch (error: any) {
    console.error("Error creating job board:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Update job board
app.put("/job-boards/:id", zValidator("json", UpdateJobBoardSchema), async (c) => {
  try {
    const id = c.req.param("id");
    const data = c.req.valid("json");
    const db = c.env.DB;

    const updates: string[] = [];
    const bindings: any[] = [];

    if (data.name !== undefined) {
      updates.push("name = ?");
      bindings.push(data.name);
    }

    if (data.description !== undefined) {
      updates.push("description = ?");
      bindings.push(data.description);
    }

    if (data.baseUrl !== undefined) {
      updates.push("base_url = ?");
      bindings.push(data.baseUrl);
    }

    if (data.loginUrl !== undefined) {
      updates.push("login_url = ?");
      bindings.push(data.loginUrl);
    }

    if (data.searchUrl !== undefined) {
      updates.push("search_url = ?");
      bindings.push(data.searchUrl);
    }

    if (data.postJobUrl !== undefined) {
      updates.push("post_job_url = ?");
      bindings.push(data.postJobUrl);
    }

    if (data.profileUrlPattern !== undefined) {
      updates.push("profile_url_pattern = ?");
      bindings.push(data.profileUrlPattern);
    }

    if (data.email !== undefined) {
      updates.push("email = ?");
      bindings.push(data.email);
    }

    // Only update password if a new one is provided
    if (data.password !== undefined && data.password !== '') {
      updates.push("password = ?");
      bindings.push(data.password);
    }

    if (data.isActive !== undefined) {
      updates.push("is_active = ?");
      bindings.push(data.isActive ? 1 : 0);
    }

    if (data.autoScrapeEnabled !== undefined) {
      updates.push("auto_scrape_enabled = ?");
      bindings.push(data.autoScrapeEnabled ? 1 : 0);
    }

    if (data.scrapeFrequency !== undefined) {
      updates.push("scrape_frequency = ?");
      bindings.push(data.scrapeFrequency);
    }

    if (data.scrapeTime !== undefined) {
      updates.push("scrape_time = ?");
      bindings.push(data.scrapeTime);
    }

    if (data.maxPagesPerScrape !== undefined) {
      updates.push("max_pages_per_scrape = ?");
      bindings.push(data.maxPagesPerScrape);
    }

    if (data.autoPostEnabled !== undefined) {
      updates.push("auto_post_enabled = ?");
      bindings.push(data.autoPostEnabled ? 1 : 0);
    }

    if (data.postFrequency !== undefined) {
      updates.push("post_frequency = ?");
      bindings.push(data.postFrequency);
    }

    if (data.postTime !== undefined) {
      updates.push("post_time = ?");
      bindings.push(data.postTime);
    }

    if (data.aiOptimizePosts !== undefined) {
      updates.push("ai_optimize_posts = ?");
      bindings.push(data.aiOptimizePosts ? 1 : 0);
    }

    if (updates.length === 0) {
      return c.json({ error: "No fields to update" }, 400);
    }

    updates.push("updated_at = datetime('now')");
    bindings.push(id);

    await db.prepare(
      `UPDATE job_boards SET ${updates.join(', ')} WHERE id = ?`
    ).bind(...bindings).run();

    return c.json({
      success: true,
      message: "Job board updated successfully"
    });

  } catch (error: any) {
    console.error("Error updating job board:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Delete job board
app.delete("/job-boards/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const db = c.env.DB;

    await db.prepare("DELETE FROM job_boards WHERE id = ?").bind(id).run();

    return c.json({
      success: true,
      message: "Job board deleted successfully"
    });

  } catch (error: any) {
    console.error("Error deleting job board:", error);
    return c.json({ error: error.message }, 500);
  }
});

export default app;
