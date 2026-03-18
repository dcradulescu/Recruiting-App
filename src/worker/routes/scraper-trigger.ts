import { Hono } from "hono";
import { runJobBoardScraper } from "../lib/scraper-engine";

const app = new Hono<{ Bindings: Env }>();

// Trigger scraping for a specific job board
app.post("/scraper/trigger/:boardId", async (c) => {
  try {
    const boardId = c.req.param("boardId");
    const db = c.env.DB;

    // Get job board configuration
    const board = await db.prepare(
      "SELECT * FROM job_boards WHERE id = ? AND is_active = 1"
    ).bind(boardId).first();

    if (!board) {
      return c.json({ error: "Job board not found or inactive" }, 404);
    }

    // Run the scraper with database config
    const config = {
      id: board.id as number,
      name: board.name as string,
      loginUrl: board.login_url as string,
      searchUrl: board.search_url as string,
      profileUrlPattern: board.profile_url_pattern as string,
      email: board.email as string,
      password: board.password as string,
      maxPagesPerScrape: board.max_pages_per_scrape as number || 10
    };

    const result = await runJobBoardScraper(config, db, c.env.FIRECRAWL_API_KEY || '');

    // Update last_scraped_at
    await db.prepare(
      "UPDATE job_boards SET last_scraped_at = datetime('now') WHERE id = ?"
    ).bind(boardId).run();

    return c.json({
      success: result.success,
      message: `Scraped ${result.pagesScraped} pages. Created ${result.created} new candidates, ${result.existing} duplicates, ${result.failed} failed.`,
      boardId: boardId,
      boardName: board.name,
      results: {
        pagesScraped: result.pagesScraped,
        totalProfiles: result.totalProfiles,
        created: result.created,
        existing: result.existing,
        failed: result.failed
      }
    });

  } catch (error: any) {
    console.error("Error triggering scraper:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Trigger scraping for all active job boards
app.post("/scraper/trigger-all", async (c) => {
  try {
    const db = c.env.DB;

    // Get all active job boards
    const result = await db.prepare(
      "SELECT * FROM job_boards WHERE is_active = 1"
    ).all();

    const boards = result.results;

    if (boards.length === 0) {
      return c.json({ error: "No active job boards found" }, 404);
    }

    const scrapeResults: any[] = [];

    // Trigger scraping for each board
    for (const board of boards) {
      try {
        const config = {
          id: board.id as number,
          name: board.name as string,
          loginUrl: board.login_url as string,
          searchUrl: board.search_url as string,
          profileUrlPattern: board.profile_url_pattern as string,
          email: board.email as string,
          password: board.password as string,
          maxPagesPerScrape: board.max_pages_per_scrape as number || 10
        };

        const result = await runJobBoardScraper(config, db, c.env.FIRECRAWL_API_KEY || '');

        // Update last_scraped_at
        await db.prepare(
          "UPDATE job_boards SET last_scraped_at = datetime('now') WHERE id = ?"
        ).bind(board.id).run();

        scrapeResults.push({
          boardId: board.id,
          boardName: board.name,
          success: result.success,
          created: result.created,
          existing: result.existing,
          failed: result.failed
        });

      } catch (error: any) {
        console.error(`Error scraping board ${board.name}:`, error);
        scrapeResults.push({
          boardId: board.id,
          boardName: board.name,
          success: false,
          error: error.message
        });
      }
    }

    const totalCreated = scrapeResults.reduce((sum, r) => sum + (r.created || 0), 0);
    const totalExisting = scrapeResults.reduce((sum, r) => sum + (r.existing || 0), 0);

    return c.json({
      success: true,
      message: `Scraped ${boards.length} job boards. Created ${totalCreated} new candidates, ${totalExisting} duplicates.`,
      count: boards.length,
      results: scrapeResults
    });

  } catch (error: any) {
    console.error("Error triggering scraper:", error);
    return c.json({ error: error.message }, 500);
  }
});

export default app;
