import { Hono } from "hono";
import { ATSScraper } from "../services/ats-scraper";

const app = new Hono<{ Bindings: Env }>();

// Get ATS scraping configuration
app.get("/config", async (c) => {
  try {
    const scraper = new ATSScraper(c.env.DB, c.env);
    const config = await scraper.getConfig();
    
    return c.json({ config });
  } catch (error: any) {
    console.error("Error fetching ATS config:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Update ATS scraping configuration
app.put("/config", async (c) => {
  try {
    const body = await c.req.json();
    const scraper = new ATSScraper(c.env.DB, c.env);
    
    await scraper.updateConfig({
      isEnabled: body.isEnabled,
      scrapeIntervalMinutes: body.scrapeIntervalMinutes,
      atsUrl: body.atsUrl
    });

    const updatedConfig = await scraper.getConfig();
    
    return c.json({ 
      success: true,
      config: updatedConfig
    });
  } catch (error: any) {
    console.error("Error updating ATS config:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Get ATS scraping history
app.get("/history", async (c) => {
  try {
    const limit = parseInt(c.req.query("limit") || "50");
    const scraper = new ATSScraper(c.env.DB, c.env);
    const history = await scraper.getHistory(limit);
    
    return c.json({ history });
  } catch (error: any) {
    console.error("Error fetching ATS history:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Manually trigger ATS scraping
app.post("/run-now", async (c) => {
  try {
    const scraper = new ATSScraper(c.env.DB, c.env);
    
    // Run in background so request doesn't timeout
    c.executionCtx.waitUntil(scraper.run());
    
    return c.json({ 
      success: true,
      message: "ATS scraping job started in background. This may take several minutes to complete. Check the history table for results."
    });
  } catch (error: any) {
    console.error("Error triggering ATS scrape:", error);
    return c.json({ 
      success: false,
      error: error.message 
    }, 500);
  }
});

export default app;
