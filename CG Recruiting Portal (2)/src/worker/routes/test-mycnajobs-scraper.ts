import { Hono } from "hono";
import Firecrawl from "@mendable/firecrawl-js";

const app = new Hono<{ Bindings: Env }>();

// Test endpoint to scrape without saving to database
app.post("/test", async (c) => {
  try {
    const firecrawl = new Firecrawl({ apiKey: c.env.FIRECRAWL_API_KEY });
    
    // MyCNAJobs search URL for testing (Greenville, SC area)
    const testUrl = "https://www.mycnajobs.com/search-resumes/?sorting=3&search=1&location=29650&miles=30";

    // Scrape with authentication
    const result = await firecrawl.scrape(testUrl, {
      formats: [
        "markdown",
        "html",
        {
          type: "json",
          prompt: `Extract all CNA candidate information from this MyCNAJobs.com search results page. For each candidate listed, extract:
- Full name
- Email address  
- Phone number
- Location (city, state, zip)
- Years of experience
- Certifications (CNA, CPR, etc.)
- Current status/availability

Return an array of all candidates found on this page.`,
          schema: {
            type: "object",
            properties: {
              candidates: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    name: { type: "string" },
                    email: { type: "string" },
                    phone: { type: "string" },
                    location: { type: "string" },
                    yearsExperience: { type: "number" },
                    certification: { type: "string" }
                  }
                }
              }
            }
          }
        }
      ],
      onlyMainContent: true,
      waitFor: 3000,
      actions: [
        // If login is required, these actions will handle it
        {
          type: "wait",
          milliseconds: 2000
        }
      ]
    });

    const extractedData = result.json as any;
    const candidates = extractedData?.candidates || [];

    return c.json({
      success: true,
      message: `Test scrape found ${candidates.length} candidates`,
      results: {
        candidatesFound: candidates.length,
        sampleCandidate: candidates[0] || null,
        allCandidates: candidates
      },
      rawContent: {
        markdownPreview: result.markdown?.substring(0, 500) || "No markdown content",
        htmlPreview: result.html?.substring(0, 500) || "No HTML content"
      }
    });

  } catch (error: any) {
    console.error("Error testing scraper:", error);
    return c.json({
      success: false,
      error: error.message || "Failed to test scrape"
    }, 500);
  }
});

export default app;
