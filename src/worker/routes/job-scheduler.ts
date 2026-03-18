import { Hono } from "hono";

const app = new Hono<{ Bindings: Env }>();

// Run scheduled tasks - called by a cron trigger or manually
app.post("/scheduler/run", async (c) => {
  try {
    const db = c.env.DB;
    const now = new Date();
    const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    const currentDay = now.getDay(); // 0 = Sunday, 1 = Monday, etc.

    const results = {
      scrapeTasksRun: 0,
      postTasksRun: 0,
      errors: [] as string[],
    };

    // Get active boards with auto-scraping enabled
    const scrapeBoards = await db.prepare(`
      SELECT * FROM job_boards 
      WHERE is_active = 1 
      AND auto_scrape_enabled = 1
      AND candidate_search_url IS NOT NULL
      AND (
        (scrape_frequency = 'hourly')
        OR (scrape_frequency = 'daily' AND scrape_time = ?)
        OR (scrape_frequency = 'weekly' AND scrape_time = ? AND ? = 1)
      )
    `).bind(currentTime, currentTime, currentDay).all();

    // Run scraping tasks
    for (const board of scrapeBoards.results) {
      try {
        // Check if we should run based on last scraped time
        if (board.last_scraped_at) {
          const lastScraped = new Date(board.last_scraped_at as string);
          const hoursSinceLastScrape = (now.getTime() - lastScraped.getTime()) / (1000 * 60 * 60);

          if (board.scrape_frequency === 'hourly' && hoursSinceLastScrape < 1) {
            continue; // Skip if scraped less than an hour ago
          }
          if (board.scrape_frequency === 'daily' && hoursSinceLastScrape < 23) {
            continue; // Skip if scraped less than 23 hours ago
          }
          if (board.scrape_frequency === 'weekly' && hoursSinceLastScrape < 167) {
            continue; // Skip if scraped less than 167 hours ago (7 days - 1 hour)
          }
        }

        // Trigger scraping (this would call the scrape endpoint)
        console.log(`Triggering scrape for board: ${board.name}`);
        
        // Update next scrape time
        let nextScrapeDate = new Date(now);
        if (board.scrape_frequency === 'hourly') {
          nextScrapeDate.setHours(nextScrapeDate.getHours() + 1);
        } else if (board.scrape_frequency === 'daily') {
          nextScrapeDate.setDate(nextScrapeDate.getDate() + 1);
        } else if (board.scrape_frequency === 'weekly') {
          nextScrapeDate.setDate(nextScrapeDate.getDate() + 7);
        }

        await db.prepare(`
          UPDATE job_boards 
          SET next_scrape_at = ?, updated_at = datetime('now')
          WHERE id = ?
        `).bind(nextScrapeDate.toISOString(), board.id).run();

        results.scrapeTasksRun++;
      } catch (error: any) {
        console.error(`Error scheduling scrape for board ${board.name}:`, error);
        results.errors.push(`Scrape ${board.name}: ${error.message}`);
      }
    }

    // Get active boards with auto-posting enabled
    const postBoards = await db.prepare(`
      SELECT * FROM job_boards 
      WHERE is_active = 1 
      AND auto_post_enabled = 1
      AND post_job_url IS NOT NULL
      AND (
        (post_frequency = 'daily' AND post_time = ?)
        OR (post_frequency = 'weekly' AND post_time = ? AND ? = 1)
      )
    `).bind(currentTime, currentTime, currentDay).all();

    // Run posting tasks
    for (const board of postBoards.results) {
      try {
        // Check if we should run based on last posted time
        if (board.last_posted_at) {
          const lastPosted = new Date(board.last_posted_at as string);
          const hoursSinceLastPost = (now.getTime() - lastPosted.getTime()) / (1000 * 60 * 60);

          if (board.post_frequency === 'daily' && hoursSinceLastPost < 23) {
            continue;
          }
          if (board.post_frequency === 'weekly' && hoursSinceLastPost < 167) {
            continue;
          }
        }

        // Get pending jobs for this board
        const pendingJobs = await db.prepare(`
          SELECT COUNT(*) as count FROM job_board_postings jbp
          JOIN jobs j ON jbp.job_id = j.id
          WHERE jbp.job_board_id = ? 
          AND jbp.status = 'pending'
          AND j.status = 'active'
        `).bind(board.id).first();

        if (pendingJobs && (pendingJobs.count as number) > 0) {
          console.log(`Triggering post for board: ${board.name} (${pendingJobs.count} pending jobs)`);
          
          // Update next post time
          let nextPostDate = new Date(now);
          if (board.post_frequency === 'daily') {
            nextPostDate.setDate(nextPostDate.getDate() + 1);
          } else if (board.post_frequency === 'weekly') {
            nextPostDate.setDate(nextPostDate.getDate() + 7);
          }

          await db.prepare(`
            UPDATE job_boards 
            SET next_post_at = ?, updated_at = datetime('now')
            WHERE id = ?
          `).bind(nextPostDate.toISOString(), board.id).run();

          results.postTasksRun++;
        }
      } catch (error: any) {
        console.error(`Error scheduling posts for board ${board.name}:`, error);
        results.errors.push(`Post ${board.name}: ${error.message}`);
      }
    }

    // Check for jobs that need auto-refresh
    const jobsToRefresh = await db.prepare(`
      SELECT * FROM jobs 
      WHERE auto_refresh_enabled = 1 
      AND status = 'active'
      AND (
        last_refreshed_at IS NULL 
        OR datetime(last_refreshed_at, '+' || refresh_frequency_days || ' days') <= datetime('now')
      )
    `).all();

    for (const job of jobsToRefresh.results) {
      try {
        console.log(`Refreshing job: ${job.title}`);
        
        await db.prepare(`
          UPDATE jobs 
          SET 
            last_refreshed_at = datetime('now'),
            updated_at = datetime('now')
          WHERE id = ?
        `).bind(job.id).run();

        // Update all active postings for this job
        await db.prepare(`
          UPDATE job_board_postings 
          SET posted_at = datetime('now'), updated_at = datetime('now')
          WHERE job_id = ? AND status = 'active'
        `).bind(job.id).run();

      } catch (error: any) {
        console.error(`Error refreshing job ${job.title}:`, error);
        results.errors.push(`Refresh ${job.title}: ${error.message}`);
      }
    }

    return c.json({
      success: true,
      timestamp: now.toISOString(),
      scrapeTasksRun: results.scrapeTasksRun,
      postTasksRun: results.postTasksRun,
      jobsRefreshed: jobsToRefresh.results.length,
      errors: results.errors
    });

  } catch (error: any) {
    console.error("Error running scheduler:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Get upcoming scheduled tasks
app.get("/scheduler/upcoming", async (c) => {
  try {
    const db = c.env.DB;

    const upcomingScrapes = await db.prepare(`
      SELECT 
        id,
        name,
        scrape_frequency,
        scrape_time,
        next_scrape_at,
        last_scraped_at
      FROM job_boards 
      WHERE is_active = 1 
      AND auto_scrape_enabled = 1
      ORDER BY next_scrape_at ASC
      LIMIT 10
    `).all();

    const upcomingPosts = await db.prepare(`
      SELECT 
        id,
        name,
        post_frequency,
        post_time,
        next_post_at,
        last_posted_at
      FROM job_boards 
      WHERE is_active = 1 
      AND auto_post_enabled = 1
      ORDER BY next_post_at ASC
      LIMIT 10
    `).all();

    const upcomingRefreshes = await db.prepare(`
      SELECT 
        id,
        title,
        auto_refresh_enabled,
        refresh_frequency_days,
        last_refreshed_at,
        datetime(last_refreshed_at, '+' || refresh_frequency_days || ' days') as next_refresh_at
      FROM jobs 
      WHERE auto_refresh_enabled = 1 
      AND status = 'active'
      ORDER BY next_refresh_at ASC
      LIMIT 10
    `).all();

    return c.json({
      upcomingScrapes: upcomingScrapes.results,
      upcomingPosts: upcomingPosts.results,
      upcomingRefreshes: upcomingRefreshes.results
    });

  } catch (error: any) {
    console.error("Error getting upcoming tasks:", error);
    return c.json({ error: error.message }, 500);
  }
});

export default app;
