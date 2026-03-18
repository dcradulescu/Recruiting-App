import { Hono } from "hono";
import { StatusManager } from "../services/status-manager";
import Firecrawl from "@mendable/firecrawl-js";

const app = new Hono<{ Bindings: Env }>();

interface CandidateData {
  name: string;
  email?: string;
  phone?: string;
  location?: string;
  title?: string;
  experience?: string;
  certifications?: string[];
  profileUrl?: string;
}

// Scrape candidates from a job board
app.post("/scrape-job-board", async (c) => {
  try {
    const { jobBoardId } = await c.req.json();
    const db = c.env.DB;

    if (!jobBoardId) {
      return c.json({ error: "jobBoardId is required" }, 400);
    }

    // Get job board configuration
    const board = await db.prepare("SELECT * FROM job_boards WHERE id = ?").bind(jobBoardId).first();

    if (!board) {
      return c.json({ error: "Job board not found" }, 404);
    }

    if (!board.search_url) {
      return c.json({ error: "Job board has no search URL configured" }, 400);
    }

    if (!c.env.FIRECRAWL_API_KEY) {
      return c.json({ error: "Firecrawl API key not configured" }, 500);
    }

    const firecrawl = new Firecrawl({ apiKey: c.env.FIRECRAWL_API_KEY });

    // Scrape the candidate search page
    const scrapeResult = await firecrawl.scrape(board.search_url as string, {
      formats: [
        'markdown',
        {
          type: 'json',
          prompt: `Extract all candidate profiles from this page. For each candidate found, extract:
- Name (required)
- Email (if available)
- Phone number (if available)
- Location/city (if available)
- Job title or role (if available)
- Years of experience or experience summary (if available)
- Certifications or licenses (if available)
- Profile URL (the link to their full profile, if available)

Return an array of candidate objects.`,
          schema: {
            type: 'object',
            properties: {
              candidates: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    name: { type: 'string' },
                    email: { type: 'string' },
                    phone: { type: 'string' },
                    location: { type: 'string' },
                    title: { type: 'string' },
                    experience: { type: 'string' },
                    certifications: {
                      type: 'array',
                      items: { type: 'string' }
                    },
                    profileUrl: { type: 'string' }
                  },
                  required: ['name']
                }
              }
            }
          }
        }
      ],
      onlyMainContent: true,
      waitFor: 5000,
      timeout: 90000
    });

    const candidates: CandidateData[] = (scrapeResult.json as any)?.candidates || [];

    if (candidates.length === 0) {
      return c.json({
        success: true,
        candidatesFound: 0,
        candidatesImported: 0,
        message: "No candidates found on the page"
      });
    }

    // Store candidates in database
    let importedCount = 0;
    const importedCandidates = [];

    for (const candidate of candidates) {
      try {
        // Generate unique candidate_id
        const candidateId = `CAND-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;

        // Insert candidate with CG-candidate status
        const result = await db.prepare(`
          INSERT INTO candidates (
            candidate_id,
            source_platform,
            full_name,
            email,
            phone_mobile,
            city,
            state,
            years_experience,
            specializations,
            profile_url,
            ats_status,
            created_at,
            updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'CG-candidate', datetime('now'), datetime('now'))
        `).bind(
          candidateId,
          board.name,
          candidate.name,
          candidate.email || null,
          candidate.phone || null,
          candidate.location?.split(',')[0]?.trim() || null,
          candidate.location?.split(',')[1]?.trim() || null,
          candidate.experience || null,
          candidate.certifications ? JSON.stringify(candidate.certifications) : null,
          candidate.profileUrl || board.search_url
        ).run();

        // Trigger status workflow for new scraped candidate
        const newCandidateId = result.meta.last_row_id;
        const statusManager = new StatusManager(db);
        await statusManager.changeStatus(
          Number(newCandidateId),
          'CG-candidate',
          'Scraped from job board',
          'system'
        );

        importedCandidates.push({
          candidateId,
          name: candidate.name,
          source: board.name
        });

        importedCount++;
      } catch (error: any) {
        console.error(`Failed to import candidate ${candidate.name}:`, error);
        // Continue with next candidate
      }
    }

    // Update last scrape timestamp
    await db.prepare(`
      UPDATE job_boards 
      SET last_scraped_at = datetime('now'), updated_at = datetime('now')
      WHERE id = ?
    `).bind(jobBoardId).run();

    return c.json({
      success: true,
      candidatesFound: candidates.length,
      candidatesImported: importedCount,
      candidates: importedCandidates,
      boardName: board.name
    });

  } catch (error: any) {
    console.error("Error scraping job board:", error);
    return c.json({ 
      error: error.message,
      details: error.toString()
    }, 500);
  }
});

// Scrape candidate profile details
app.post("/scrape-candidate-profile", async (c) => {
  try {
    const { profileUrl } = await c.req.json();

    if (!profileUrl) {
      return c.json({ error: "profileUrl is required" }, 400);
    }

    if (!c.env.FIRECRAWL_API_KEY) {
      return c.json({ error: "Firecrawl API key not configured" }, 500);
    }

    const firecrawl = new Firecrawl({ apiKey: c.env.FIRECRAWL_API_KEY });

    const result = await firecrawl.scrape(profileUrl, {
      formats: [
        {
          type: 'json',
          prompt: `Extract detailed candidate information from this profile page:
- Name
- Email address
- Phone number
- Location
- Current job title
- Years of experience
- Work history (companies and roles)
- Education
- Certifications and licenses
- Skills
- Summary or bio`,
          schema: {
            type: 'object',
            properties: {
              name: { type: 'string' },
              email: { type: 'string' },
              phone: { type: 'string' },
              location: { type: 'string' },
              title: { type: 'string' },
              yearsExperience: { type: 'string' },
              workHistory: { type: 'string' },
              education: { type: 'string' },
              certifications: {
                type: 'array',
                items: { type: 'string' }
              },
              skills: {
                type: 'array',
                items: { type: 'string' }
              },
              summary: { type: 'string' }
            }
          }
        }
      ],
      onlyMainContent: true,
      waitFor: 2000,
      timeout: 30000
    });

    return c.json({
      success: true,
      profile: result.json
    });

  } catch (error: any) {
    console.error("Error scraping candidate profile:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Test endpoint: simulate a scrape to verify workflow integration
app.post("/test-scrape", async (c) => {
  try {
    const db = c.env.DB;
    
    // Simulate scraped candidates
    const testCandidates = [
      {
        name: "Maria Rodriguez",
        email: "maria.rodriguez@example.com",
        phone: "(555) 123-4567",
        location: "Miami, FL",
        title: "Certified Nursing Assistant",
        experience: "5 years",
        certifications: ["CNA", "CPR", "First Aid"]
      },
      {
        name: "James Thompson",
        email: "james.t@example.com",
        phone: "(555) 234-5678",
        location: "Orlando, FL",
        title: "Home Health Aide",
        experience: "3 years",
        certifications: ["HHA", "CPR"]
      },
      {
        name: "Sarah Chen",
        email: "sarah.chen@example.com",
        phone: "(555) 345-6789",
        location: "Tampa, FL",
        title: "Caregiver",
        experience: "7 years",
        certifications: ["CNA", "HHA", "CPR", "Alzheimer's Care"]
      }
    ];

    let importedCount = 0;
    const importedCandidates = [];

    for (const candidate of testCandidates) {
      try {
        const candidateId = `CAND-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;

        const result = await db.prepare(`
          INSERT INTO candidates (
            candidate_id, source_platform, full_name, first_name, last_name,
            email, phone_mobile, city, state, years_experience, specializations,
            profile_url, ats_status, created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'CG-candidate', datetime('now'), datetime('now'))
        `).bind(
          candidateId,
          "Test Scrape",
          candidate.name,
          candidate.name.split(' ')[0],
          candidate.name.split(' ').slice(1).join(' '),
          candidate.email,
          candidate.phone,
          candidate.location.split(',')[0]?.trim() || null,
          candidate.location.split(',')[1]?.trim() || null,
          candidate.experience,
          JSON.stringify(candidate.certifications),
          "https://example.com/test-profile"
        ).run();

        // Trigger workflow for new candidate
        const newCandidateId = result.meta.last_row_id;
        const statusManager = new StatusManager(db);
        await statusManager.changeStatus(
          Number(newCandidateId),
          'CG-candidate',
          'Test scrape simulation',
          'system'
        );

        importedCandidates.push({
          id: newCandidateId,
          candidateId,
          name: candidate.name,
          status: 'CG-candidate'
        });

        importedCount++;
      } catch (error: any) {
        console.error(`Failed to import test candidate:`, error);
      }
    }

    return c.json({
      success: true,
      message: "Test scrape completed - 3 simulated candidates imported",
      candidatesFound: testCandidates.length,
      candidatesImported: importedCount,
      candidates: importedCandidates,
      note: "These candidates now have 'CG-candidate' status which should trigger nurture workflows"
    });

  } catch (error: any) {
    console.error("Test scrape error:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Authenticated scrape for MyCNAJobs
app.post("/scrape-mycnajobs", async (c) => {
  try {
    const db = c.env.DB;
    
    if (!c.env.FIRECRAWL_API_KEY) {
      return c.json({ error: "Firecrawl API key not configured" }, 500);
    }
    
    if (!c.env.MYCNAJOBS_EMAIL || !c.env.MYCNAJOBS_PASSWORD) {
      return c.json({ error: "MyCNAJobs credentials not configured" }, 500);
    }

    const firecrawl = new Firecrawl({ apiKey: c.env.FIRECRAWL_API_KEY });

    // Step 1: Login to MyCNAJobs using page actions
    console.log("Attempting MyCNAJobs login...");
    
    const loginResult = await firecrawl.scrape("https://www.mycnajobs.com/login/", {
      formats: ['markdown'],
      waitFor: 3000,
      timeout: 60000,
      actions: [
        // Wait for page to fully load
        { type: 'wait', milliseconds: 2000 },
        
        // Fill in email field
        { type: 'write', selector: 'input[name="email"], input[type="email"], #email', text: c.env.MYCNAJOBS_EMAIL },
        
        // Fill in password field  
        { type: 'write', selector: 'input[name="password"], input[type="password"], #password', text: c.env.MYCNAJOBS_PASSWORD },
        
        // Wait briefly
        { type: 'wait', milliseconds: 500 },
        
        // Click login button
        { type: 'click', selector: 'button[type="submit"], input[type="submit"], .login-btn, #login-btn' },
        
        // Wait for login to complete and redirect
        { type: 'wait', milliseconds: 5000 },
        
        // Take screenshot to verify login success
        { type: 'screenshot', fullPage: false }
      ]
    });

    // Check if login was successful by looking at the page content
    const loginSuccess = loginResult.markdown && 
      !loginResult.markdown.includes('Login') && 
      !loginResult.markdown.includes('Sign In') &&
      !loginResult.markdown.includes('Invalid');
    
    const actionsResult = loginResult.actions as { screenshots?: string[] } | undefined;
    const screenshotUrl = actionsResult?.screenshots?.[0];
    
    console.log("Login success:", loginSuccess, "Screenshot:", screenshotUrl);

    // Step 2: Navigate to browse caregivers page
    console.log("Navigating to browse caregivers...");
    
    const browseResult = await firecrawl.scrape("https://www.mycnajobs.com/browse-caregivers/", {
      formats: [
        'markdown',
        {
          type: 'json',
          prompt: `Extract all caregiver/candidate profiles from this page. For each person found, extract:
- Name (required)
- Email (if visible)
- Phone number (if visible)
- Location/city/state
- Job title or role (CNA, HHA, Caregiver, etc.)
- Years of experience
- Certifications (CNA, HHA, CPR, etc.)
- Profile URL or link to their full profile
- Availability
- Hourly rate if shown

Return an array of candidate objects. Extract as many candidates as you can find on the page.`,
          schema: {
            type: 'object',
            properties: {
              candidates: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    name: { type: 'string' },
                    email: { type: 'string' },
                    phone: { type: 'string' },
                    location: { type: 'string' },
                    title: { type: 'string' },
                    experience: { type: 'string' },
                    certifications: {
                      type: 'array',
                      items: { type: 'string' }
                    },
                    profileUrl: { type: 'string' },
                    availability: { type: 'string' },
                    hourlyRate: { type: 'string' }
                  },
                  required: ['name']
                }
              }
            }
          }
        }
      ],
      onlyMainContent: true,
      waitFor: 5000,
      timeout: 90000
    });

    const candidates: CandidateData[] = (browseResult.json as any)?.candidates || [];

    // Step 3: Import candidates to database
    let importedCount = 0;
    const importedCandidates = [];
    const skippedDuplicates = [];

    for (const candidate of candidates) {
      try {
        // Check for existing candidate by name (avoid duplicates)
        const existing = await db.prepare(
          "SELECT id FROM candidates WHERE full_name = ? AND source_platform = 'MyCNAJobs'"
        ).bind(candidate.name).first();

        if (existing) {
          skippedDuplicates.push(candidate.name);
          continue;
        }

        const candidateId = `MCNAJ-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;

        const result = await db.prepare(`
          INSERT INTO candidates (
            candidate_id, source_platform, full_name, first_name, last_name,
            email, phone_mobile, city, state, years_experience, specializations,
            profile_url, ats_status, created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'CG-candidate', datetime('now'), datetime('now'))
        `).bind(
          candidateId,
          "MyCNAJobs",
          candidate.name,
          candidate.name.split(' ')[0] || null,
          candidate.name.split(' ').slice(1).join(' ') || null,
          candidate.email || null,
          candidate.phone || null,
          candidate.location?.split(',')[0]?.trim() || null,
          candidate.location?.split(',')[1]?.trim() || null,
          candidate.experience || null,
          candidate.certifications ? JSON.stringify(candidate.certifications) : null,
          candidate.profileUrl || "https://www.mycnajobs.com/browse-caregivers/"
        ).run();

        // Trigger workflow for new candidate
        const newCandidateId = result.meta.last_row_id;
        const statusManager = new StatusManager(db);
        await statusManager.changeStatus(
          Number(newCandidateId),
          'CG-candidate',
          'Scraped from MyCNAJobs',
          'system'
        );

        importedCandidates.push({
          id: newCandidateId,
          candidateId,
          name: candidate.name,
          location: candidate.location,
          certifications: candidate.certifications
        });

        importedCount++;
      } catch (error: any) {
        console.error(`Failed to import candidate ${candidate.name}:`, error);
      }
    }

    // Update job board last scraped timestamp
    await db.prepare(`
      UPDATE job_boards 
      SET last_scraped_at = datetime('now'), updated_at = datetime('now')
      WHERE name LIKE '%MyCNAJobs%'
    `).run();

    return c.json({
      success: true,
      loginAttempted: true,
      loginScreenshot: screenshotUrl,
      pageContentLength: browseResult.markdown?.length || 0,
      candidatesFound: candidates.length,
      candidatesImported: importedCount,
      skippedDuplicates: skippedDuplicates.length,
      candidates: importedCandidates,
      rawCandidates: candidates.slice(0, 5), // First 5 for debugging
      message: importedCount > 0 
        ? `Successfully imported ${importedCount} candidates from MyCNAJobs`
        : candidates.length > 0 
          ? `Found ${candidates.length} candidates but all were duplicates`
          : "No candidates found - page may require different navigation"
    });

  } catch (error: any) {
    console.error("MyCNAJobs scrape error:", error);
    return c.json({ 
      error: error.message,
      details: error.toString()
    }, 500);
  }
});

// Scrape any URL (for testing different job boards)
app.post("/scrape-url", async (c) => {
  try {
    const { url } = await c.req.json();

    if (!url) {
      return c.json({ error: "url is required" }, 400);
    }

    if (!c.env.FIRECRAWL_API_KEY) {
      return c.json({ error: "Firecrawl API key not configured" }, 500);
    }

    const firecrawl = new Firecrawl({ apiKey: c.env.FIRECRAWL_API_KEY });

    const result = await firecrawl.scrape(url, {
      formats: ['markdown'],
      onlyMainContent: true,
      waitFor: 3000,
      timeout: 60000
    });

    return c.json({
      success: true,
      url,
      contentLength: result.markdown?.length || 0,
      preview: result.markdown?.substring(0, 2000) || "No content extracted"
    });

  } catch (error: any) {
    console.error("URL scrape error:", error);
    return c.json({ error: error.message }, 500);
  }
});

export default app;
