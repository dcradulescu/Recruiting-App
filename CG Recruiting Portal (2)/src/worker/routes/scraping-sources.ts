import { Hono } from "hono";
import { MultiSourceScraper } from "../services/multi-source-scraper";

const app = new Hono<{ Bindings: Env }>();

// Get all scraping sources
app.get("/sources", async (c) => {
  try {
    const scraper = new MultiSourceScraper(c.env.DB, c.env);
    const sources = await scraper.getAllSources();
    
    // Mask passwords in response
    const maskedSources = sources.map(s => ({
      ...s,
      password: s.password ? '********' : null
    }));
    
    return c.json({ sources: maskedSources });
  } catch (error: any) {
    console.error("Error fetching scraping sources:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Get single scraping source
app.get("/sources/:id", async (c) => {
  try {
    const id = parseInt(c.req.param("id"));
    const scraper = new MultiSourceScraper(c.env.DB, c.env);
    const source = await scraper.getSource(id);
    
    if (!source) {
      return c.json({ error: "Source not found" }, 404);
    }
    
    // Mask password in response
    return c.json({ 
      source: {
        ...source,
        password: source.password ? '********' : null
      }
    });
  } catch (error: any) {
    console.error("Error fetching scraping source:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Create scraping source
app.post("/sources", async (c) => {
  try {
    const body = await c.req.json();
    const scraper = new MultiSourceScraper(c.env.DB, c.env);
    
    const sourceId = await scraper.createSource({
      name: body.name,
      description: body.description,
      sourceType: body.sourceType,
      baseUrl: body.baseUrl,
      loginUrl: body.loginUrl,
      scrapingUrl: body.scrapingUrl,
      username: body.username,
      password: body.password,
      apiKey: body.apiKey,
      isEnabled: body.isEnabled,
      scrapeFrequency: body.scrapeFrequency,
      scrapeIntervalMinutes: body.scrapeIntervalMinutes,
      maxResultsPerRun: body.maxResultsPerRun,
      authenticationType: body.authenticationType,
      authConfig: body.authConfig,
      fieldMappings: body.fieldMappings
    });

    return c.json({ 
      success: true,
      sourceId,
      message: "Scraping source created successfully"
    }, 201);
  } catch (error: any) {
    console.error("Error creating scraping source:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Update scraping source
app.put("/sources/:id", async (c) => {
  try {
    const id = parseInt(c.req.param("id"));
    const body = await c.req.json();
    const scraper = new MultiSourceScraper(c.env.DB, c.env);
    
    // Don't update password if it's the masked value
    const updateData: any = { ...body };
    if (updateData.password === '********') {
      delete updateData.password;
    }
    
    await scraper.updateSource(id, updateData);

    return c.json({ 
      success: true,
      message: "Scraping source updated successfully"
    });
  } catch (error: any) {
    console.error("Error updating scraping source:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Delete scraping source
app.delete("/sources/:id", async (c) => {
  try {
    const id = parseInt(c.req.param("id"));
    const scraper = new MultiSourceScraper(c.env.DB, c.env);
    
    await scraper.deleteSource(id);

    return c.json({ 
      success: true,
      message: "Scraping source deleted successfully"
    });
  } catch (error: any) {
    console.error("Error deleting scraping source:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Run scraping for a source
app.post("/sources/:id/run", async (c) => {
  try {
    const id = parseInt(c.req.param("id"));
    const scraper = new MultiSourceScraper(c.env.DB, c.env);
    
    // Run in background so request doesn't timeout
    c.executionCtx.waitUntil(scraper.scrapeSource(id));
    
    return c.json({ 
      success: true,
      message: "Scraping job started in background. This may take several minutes. Check the history table for results."
    });
  } catch (error: any) {
    console.error("Error running scraper:", error);
    return c.json({ 
      success: false,
      error: error.message 
    }, 500);
  }
});

// Get scraping history for a source
app.get("/sources/:id/history", async (c) => {
  try {
    const id = parseInt(c.req.param("id"));
    const limit = parseInt(c.req.query("limit") || "50");
    const scraper = new MultiSourceScraper(c.env.DB, c.env);
    
    const history = await scraper.getHistory(id, limit);
    
    return c.json({ history });
  } catch (error: any) {
    console.error("Error fetching scraping history:", error);
    return c.json({ error: error.message }, 500);
  }
});

export default app;
