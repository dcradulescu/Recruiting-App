/**
 * Daily scraping configuration and monitoring routes
 */

import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import { DailyScraper } from "../services/daily-scraper";

const app = new Hono<{ Bindings: Env }>();

// Get current configuration
app.get("/config", async (c) => {
  try {
    const scraper = new DailyScraper(c.env.DB, c.env);
    const config = await scraper.getConfig();

    if (!config) {
      return c.json({ error: "Configuration not found" }, 404);
    }

    const monthlyViews = await scraper.getMonthlyViewCount();
    const viewsRemaining = config.monthlyViewLimit - monthlyViews;

    return c.json({
      config,
      monthlyViews,
      viewsRemaining,
      percentUsed: Math.round((monthlyViews / config.monthlyViewLimit) * 100)
    });
  } catch (error: any) {
    console.error("Error fetching config:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Update configuration
app.put("/config", zValidator("json", z.object({
  isEnabled: z.boolean().optional(),
  dailyLimit: z.number().min(1).max(50).optional(),
  monthlyViewLimit: z.number().min(1).optional(),
  searchUrl: z.string().url().optional()
})), async (c) => {
  try {
    const updates = c.req.valid("json");
    const db = c.env.DB;

    const setParts: string[] = [];
    const bindings: any[] = [];

    if (updates.isEnabled !== undefined) {
      setParts.push("is_enabled = ?");
      bindings.push(updates.isEnabled ? 1 : 0);
    }

    if (updates.dailyLimit !== undefined) {
      setParts.push("daily_limit = ?");
      bindings.push(updates.dailyLimit);
    }

    if (updates.monthlyViewLimit !== undefined) {
      setParts.push("monthly_view_limit = ?");
      bindings.push(updates.monthlyViewLimit);
    }

    if (updates.searchUrl !== undefined) {
      setParts.push("search_url = ?");
      bindings.push(updates.searchUrl);
    }

    setParts.push("updated_at = datetime('now')");

    await db.prepare(
      `UPDATE daily_scraping_config SET ${setParts.join(', ')} WHERE id = (SELECT id FROM daily_scraping_config ORDER BY id DESC LIMIT 1)`
    ).bind(...bindings).run();

    return c.json({ success: true });
  } catch (error: any) {
    console.error("Error updating config:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Get scraping history
app.get("/history", async (c) => {
  try {
    const db = c.env.DB;
    const limit = parseInt(c.req.query("limit") || "30");

    const result = await db.prepare(`
      SELECT * FROM daily_scraping_history
      ORDER BY run_date DESC
      LIMIT ?
    `).bind(limit).all();

    return c.json({
      history: result.results.map((h: any) => ({
        id: h.id,
        runDate: h.run_date,
        candidatesScraped: h.candidates_scraped,
        candidatesCreated: h.candidates_created,
        candidatesSkipped: h.candidates_skipped,
        viewsUsed: h.views_used,
        errorMessage: h.error_message,
        completedAt: h.completed_at,
        createdAt: h.created_at
      }))
    });
  } catch (error: any) {
    console.error("Error fetching history:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Get monthly statistics
app.get("/monthly-stats", async (c) => {
  try {
    const db = c.env.DB;

    // Current month stats
    const currentMonth = await db.prepare(`
      SELECT 
        COUNT(*) as runs,
        SUM(candidates_created) as total_created,
        SUM(views_used) as total_views
      FROM daily_scraping_history
      WHERE run_date >= date('now', 'start of month')
    `).first();

    // Last 12 months
    const monthlyData = await db.prepare(`
      SELECT 
        strftime('%Y-%m', run_date) as month,
        COUNT(*) as runs,
        SUM(candidates_created) as created,
        SUM(views_used) as views
      FROM daily_scraping_history
      WHERE run_date >= date('now', '-12 months')
      GROUP BY month
      ORDER BY month DESC
    `).all();

    return c.json({
      currentMonth,
      monthlyData: monthlyData.results
    });
  } catch (error: any) {
    console.error("Error fetching stats:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Manually trigger a scraping job (for testing or via external cron)
app.post("/run-now", async (c) => {
  try {
    // Verify API key if configured
    const apiKey = c.req.header("X-API-Key");
    if (c.env.CRON_API_KEY && apiKey !== c.env.CRON_API_KEY) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const scraper = new DailyScraper(c.env.DB, c.env);
    const config = await scraper.getConfig();

    if (!config) {
      return c.json({ error: "Configuration not found" }, 404);
    }

    if (!config.isEnabled) {
      return c.json({ error: "Daily scraping is disabled" }, 400);
    }

    const db = c.env.DB;
    const today = new Date().toISOString().split('T')[0];

    // Start the scraping job in the background
    c.executionCtx.waitUntil((async () => {
      try {
        console.log("[DailyScraper] Manual run triggered");
        const result = await scraper.scrapeCandidates(config.dailyLimit);

        // Record the run in history
        await db.prepare(`
          INSERT INTO daily_scraping_history (
            run_date, candidates_scraped, candidates_created, 
            candidates_skipped, views_used, error_message, completed_at
          ) VALUES (?, ?, ?, ?, ?, ?, datetime('now'))
        `).bind(
          today,
          result.candidatesScraped,
          result.candidatesCreated,
          result.candidatesSkipped,
          result.viewsUsed,
          result.errorMessage || null
        ).run();

        // Update last run time in config
        await db.prepare(
          "UPDATE daily_scraping_config SET last_run_at = datetime('now'), updated_at = datetime('now')"
        ).run();

        console.log(`[DailyScraper] Manual run completed: ${result.candidatesCreated} new candidates`);
      } catch (error: any) {
        console.error("[DailyScraper] Manual run error:", error);
        // Record error in history
        await db.prepare(`
          INSERT INTO daily_scraping_history (
            run_date, candidates_scraped, candidates_created, 
            candidates_skipped, views_used, error_message, completed_at
          ) VALUES (?, 0, 0, 0, 0, ?, datetime('now'))
        `).bind(today, error.message).run();
      }
    })());

    // Return immediately
    return c.json({
      success: true,
      message: `Scraping job started! It will process up to ${config.dailyLimit} candidates. Check back in a few minutes to see the results in the history table below.`
    });
  } catch (error: any) {
    console.error("Error starting scraper:", error);
    return c.json({ error: error.message }, 500);
  }
});

export default app;
