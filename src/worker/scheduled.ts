/**
 * Scheduled event handler for Cloudflare Workers
 * Processes workflow executions on a regular schedule
 * Runs daily candidate scraping at midnight
 * Runs ATS scraping hourly
 */

import { WorkflowProcessor } from "./services/workflow-processor";
import { DailyScraper } from "./services/daily-scraper";
import { ATSScraper } from "./services/ats-scraper";

export async function handleScheduled(
  event: ScheduledEvent,
  env: Env,
  _ctx: ExecutionContext
): Promise<void> {
  console.log("Scheduled event triggered:", event.cron);

  try {
    const now = new Date();
    
    // Run workflow processor (every 15 minutes)
    const processor = new WorkflowProcessor(env.DB, env);
    const workflowResult = await processor.processPendingWorkflows();

    console.log("Workflow processing complete:", {
      processed: workflowResult.processed,
      errors: workflowResult.errors,
      timestamp: new Date().toISOString()
    });

    // Run ATS scraper (hourly)
    // Checks for new job applicants from MyCNAJobs ATS
    console.log("Running ATS scraper (hourly check)");
    
    const atsScraper = new ATSScraper(env.DB, env);
    const atsResult = await atsScraper.run();

    console.log("ATS scraping complete:", {
      success: atsResult.success,
      found: atsResult.applicantsFound,
      created: atsResult.applicantsCreated,
      updated: atsResult.applicantsUpdated,
      error: atsResult.errorMessage,
      timestamp: new Date().toISOString()
    });

    // Run daily scraper (at midnight UTC - 0 0 * * *)
    // Check if it's midnight hour (UTC)
    if (now.getUTCHours() === 0) {
      console.log("Running daily scraper at midnight UTC");
      
      const scraper = new DailyScraper(env.DB, env);
      const scraperResult = await scraper.runDailyJob();

      console.log("Daily scraping complete:", {
        success: scraperResult.success,
        created: scraperResult.candidatesCreated,
        views: scraperResult.viewsUsed,
        error: scraperResult.errorMessage,
        timestamp: new Date().toISOString()
      });
    }

  } catch (error) {
    console.error("Error in scheduled handler:", error);
  }
}
