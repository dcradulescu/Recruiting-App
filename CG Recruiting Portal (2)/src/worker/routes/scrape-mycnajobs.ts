import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import Firecrawl from "@mendable/firecrawl-js";
import { safeScrape, batchScrapeWithRateLimit } from "../lib/firecrawl-error-handler";
import { triggerWebhook } from "./webhooks";

const app = new Hono<{ Bindings: Env }>();

const ScrapeSchema = z.object({
  url: z.string().url(),
  scrapeType: z.enum(['job_posting', 'candidate_profile', 'search_results']).default('search_results'),
  maxPages: z.number().optional().default(10) // Limit pages to scrape
});

// Get MyCNAJobs configuration
app.get("/mycnajobs-config", async (c) => {
  try {
    return c.json({
      loginUrl: c.env.MYCNAJOBS_LOGIN_URL || "https://www.mycnajobs.com/login",
      searchUrl: c.env.MYCNAJOBS_SEARCH_URL || "https://www.mycnajobs.com/search-results-resumes/",
      profileUrlExample: c.env.MYCNAJOBS_PROFILE_URL_EXAMPLE || "https://www.mycnajobs.com/display-resume/21248504/greenville-29607.html",
      jobboardName: c.env.MYCNAJOBS_JOBBOARD_NAME || "MyCNAJobs",
      hasCredentials: !!(c.env.MYCNAJOBS_EMAIL && c.env.MYCNAJOBS_PASSWORD)
    });
  } catch (error: any) {
    console.error("Error fetching config:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Helper function to build URL with page parameter
function buildPageUrl(baseUrl: string, pageNumber: number): string {
  const url = new URL(baseUrl);
  url.searchParams.set('page', pageNumber.toString());
  
  // Set listings_per_page to 100 if not already set
  if (!url.searchParams.has('listings_per_page')) {
    url.searchParams.set('listings_per_page', '100');
  }
  
  return url.toString();
}



// Helper function to perform login to MyCNAJobs
async function loginToMyCNAJobs(
  firecrawl: Firecrawl,
  email: string,
  password: string
): Promise<void> {
  console.log('[Auth] Starting MyCNAJobs authentication flow...');
  
  // Step 1: Logout first to clear any existing session
  console.log('[Auth] Step 1: Logging out to clear session...');
  try {
    await safeScrape(firecrawl, 'https://www.mycnajobs.com/logout', {
      formats: ['markdown'],
      waitFor: 2000
    }, { maxRetries: 2 });
    console.log('[Auth] Logout successful');
  } catch (error: any) {
    console.log('[Auth] Logout failed or not needed:', error.message);
  }

  // Step 2: Navigate to login page and authenticate
  console.log('[Auth] Step 2: Navigating to login page...');
  const loginResult = await safeScrape(firecrawl, 'https://www.mycnajobs.com/login', {
    formats: ['markdown'],
    actions: [
      {
        type: 'wait',
        milliseconds: 2000
      },
      {
        type: 'write',
        text: email,
        selector: 'input[name="log"]'
      },
      {
        type: 'write',
        text: password,
        selector: 'input[name="pwd"]'
      },
      {
        type: 'click',
        selector: 'button[type="submit"]'
      },
      {
        type: 'wait',
        milliseconds: 3000
      }
    ],
    waitFor: 5000
  });

  console.log('[Auth] Login completed. Session established.');
  console.log('[Auth] Login page content preview:', loginResult.markdown?.substring(0, 500));
}

// Helper function to scrape a single search results page
async function scrapeSearchPage(
  firecrawl: Firecrawl,
  pageUrl: string,
  isAuthenticated: boolean
): Promise<{ profileUrls: string[], diagnostics: any }> {
  console.log(`[Scrape] Scraping search page: ${pageUrl}`);
  console.log(`[Scrape] Authentication status: ${isAuthenticated ? 'Logged in' : 'Not logged in'}`);

  const searchScrapeOptions: any = {
    formats: [
      "markdown",
      "links",
      {
        type: "json",
        prompt: `This is a search results page showing multiple CNA candidates. Extract:
1. All candidate profile URLs (look for links to individual candidate/resume pages)
2. Basic info visible on the listing (name, location if shown)
3. The page title and any error messages
4. Whether this appears to be a login page or access denied page

Return an array with all candidate profile URLs found on this page.`,
        schema: {
          type: "object",
          properties: {
            pageTitle: { type: "string" },
            isLoginPage: { type: "boolean" },
            isAccessDenied: { type: "boolean" },
            errorMessages: {
              type: "array",
              items: { type: "string" }
            },
            profileUrls: {
              type: "array",
              items: { type: "string" }
            },
            candidatePreviews: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  name: { type: "string" },
                  profileUrl: { type: "string" },
                  location: { type: "string" }
                }
              }
            }
          }
        }
      }
    ],
    onlyMainContent: true,
    waitFor: 3000
  };

  const searchResult = await safeScrape(firecrawl, pageUrl, searchScrapeOptions);
  const searchData = searchResult.json as any;
  
  // Log diagnostic information
  const diagnostics = {
    pageTitle: searchData?.pageTitle || 'Unknown',
    isLoginPage: searchData?.isLoginPage || false,
    isAccessDenied: searchData?.isAccessDenied || false,
    errorMessages: searchData?.errorMessages || [],
    totalLinks: searchResult.links?.length || 0,
    markdownPreview: searchResult.markdown?.substring(0, 500) || ''
  };

  console.log('[Scrape] Page diagnostics:', JSON.stringify(diagnostics, null, 2));
  
  // Extract profile URLs - try multiple sources
  let profileUrls: string[] = [];
  
  // From JSON extraction
  if (searchData?.profileUrls && Array.isArray(searchData.profileUrls)) {
    profileUrls = searchData.profileUrls;
    console.log(`[Scrape] Found ${profileUrls.length} profile URLs from JSON extraction`);
  } else if (searchData?.candidatePreviews && Array.isArray(searchData.candidatePreviews)) {
    profileUrls = searchData.candidatePreviews
      .map((p: any) => p.profileUrl)
      .filter(Boolean);
    console.log(`[Scrape] Found ${profileUrls.length} profile URLs from candidate previews`);
  }
  
  // Fallback: extract from links if JSON didn't work
  if (profileUrls.length === 0 && searchResult.links && Array.isArray(searchResult.links)) {
    console.log(`[Scrape] Analyzing ${searchResult.links.length} links for profile URLs...`);
    
    // Filter links that look like candidate profile URLs
    profileUrls = searchResult.links
      .filter((link: string) => 
        link.includes('/resume/') || 
        link.includes('/display-resume/') ||
        link.includes('/profile/') || 
        link.includes('/candidate/')
      );
    
    console.log(`[Scrape] Found ${profileUrls.length} potential profile URLs from link filtering`);
    
    // Log sample links for debugging
    if (searchResult.links.length > 0) {
      console.log('[Scrape] Sample links found:', searchResult.links.slice(0, 10));
    }
  }

  // Remove duplicates
  profileUrls = [...new Set(profileUrls)];
  
  console.log(`[Scrape] Final profile URL count after deduplication: ${profileUrls.length}`);
  
  return { profileUrls, diagnostics };
}

// Scrape MyCNAJobs search results with pagination
app.post("/scrape-mycnajobs", zValidator("json", ScrapeSchema), async (c) => {
  try {
    const { url, maxPages } = c.req.valid("json");
    const db = c.env.DB;
    const firecrawl = new Firecrawl({ apiKey: c.env.FIRECRAWL_API_KEY });

    const email = c.env.MYCNAJOBS_EMAIL;
    const password = c.env.MYCNAJOBS_PASSWORD;
    const jobboardName = c.env.MYCNAJOBS_JOBBOARD_NAME || "MyCNAJobs";

    console.log('[Scraper] Starting MyCNAJobs scrape job');
    console.log('[Scraper] Target URL:', url);
    console.log('[Scraper] Max pages:', maxPages);
    console.log('[Scraper] Credentials available:', !!(email && password));

    // Perform authentication if credentials are available
    let isAuthenticated = false;
    if (email && password) {
      try {
        await loginToMyCNAJobs(firecrawl, email, password);
        isAuthenticated = true;
      } catch (error: any) {
        console.error('[Auth] Login failed:', error.message);
        console.log('[Auth] Proceeding without authentication...');
      }
    } else {
      console.log('[Auth] No credentials provided, scraping without authentication');
    }

    // Step 1: Scrape all pages of search results to collect profile URLs
    console.log("[Scraper] Step 1: Scraping search results pages with pagination...");
    
    let allProfileUrls: string[] = [];
    let currentPage = 1;
    let pagesScraped = 0;
    const pageDiagnostics: any[] = [];

    while (currentPage <= maxPages) {
      const pageUrl = buildPageUrl(url, currentPage);
      console.log(`[Scraper] Processing page ${currentPage}/${maxPages}: ${pageUrl}`);

      try {
        const { profileUrls, diagnostics } = await scrapeSearchPage(
          firecrawl, 
          pageUrl,
          isAuthenticated
        );
        
        pageDiagnostics.push({
          page: currentPage,
          url: pageUrl,
          profilesFound: profileUrls.length,
          ...diagnostics
        });

        console.log(`[Scraper] Page ${currentPage} results: ${profileUrls.length} profiles found`);
        
        // If no profiles found, we've reached the end
        if (profileUrls.length === 0) {
          console.log(`[Scraper] No more results found at page ${currentPage}. Stopping pagination.`);
          break;
        }

        allProfileUrls.push(...profileUrls);
        pagesScraped++;
        currentPage++;

      } catch (error: any) {
        console.error(`[Scraper] Error scraping page ${currentPage}:`, error.message);
        pageDiagnostics.push({
          page: currentPage,
          url: pageUrl,
          error: error.message
        });
        // Continue to next page even if one fails
        currentPage++;
      }
    }

    // Remove duplicate URLs
    allProfileUrls = [...new Set(allProfileUrls)];
    
    console.log(`[Scraper] Scraping complete: ${allProfileUrls.length} unique profile URLs from ${pagesScraped} pages`);

    if (allProfileUrls.length === 0) {
      return c.json({
        success: false,
        error: "No candidate profile URLs found across all pages",
        pagesScraped,
        diagnostics: pageDiagnostics,
        help: "The scraper found no candidate profiles. This could mean: (1) Login credentials are required, (2) The URL structure has changed, (3) The search returned no results, or (4) Anti-scraping measures are in place."
      }, 400);
    }

    // Step 2: Scrape each individual profile with rate limiting
    console.log("Step 2: Scraping individual candidate profiles with rate limiting...");
    
    let created = 0;
    let existing = 0;
    let failed = 0;
    const candidateIds: number[] = [];
    const scrapedCandidates: any[] = [];

    // Use batch scraping with rate limiting to avoid hitting Firecrawl limits
    const batchResults = await batchScrapeWithRateLimit(
      firecrawl,
      allProfileUrls,
      {
        formats: [
          "markdown",
          {
            type: "json",
            prompt: `Extract all information from this CNA candidate profile page. Look for:
- Full name (first name and last name)
- Email address
- Phone number
- Complete location (city, state, zip code)
- All certifications (CNA, CPR, First Aid, etc.)
- Years of experience or experience level
- Current employment status
- Availability (full-time, part-time, days, nights, weekends, etc.)
- Education/training
- Work history
- Special skills or qualifications
- Any other relevant professional information

Extract all available information as completely as possible.`,
            schema: {
              type: "object",
              properties: {
                firstName: { type: "string" },
                lastName: { type: "string" },
                email: { type: "string" },
                phone: { type: "string" },
                city: { type: "string" },
                state: { type: "string" },
                zipCode: { type: "string" },
                certifications: {
                  type: "array",
                  items: { type: "string" }
                },
                yearsExperience: { type: "number" },
                experienceLevel: { type: "string" },
                currentEmploymentStatus: { type: "string" },
                availability: { type: "string" },
                education: { type: "string" },
                workHistory: { type: "string" },
                skills: {
                  type: "array",
                  items: { type: "string" }
                }
              }
            }
          }
        ],
        onlyMainContent: true,
        waitFor: 3000
      },
      2000, // 2 second delay between requests
      { maxRetries: 3 } // Retry up to 3 times per profile
    );

    // Process results
    for (let i = 0; i < batchResults.length; i++) {
      const { url: profileUrl, result, error } = batchResults[i];
      console.log(`Processing profile ${i + 1}/${batchResults.length}: ${profileUrl}`);

      if (error) {
        console.error(`Failed to scrape profile: ${error}`);
        failed++;
        continue;
      }

      try {
        const candidateData: any = result?.json;

        if (!candidateData || (!candidateData.email && !candidateData.phone)) {
          console.log(`Skipping profile - no contact info found`);
          failed++;
          continue;
        }

        scrapedCandidates.push(candidateData);

        // Check if candidate already exists by email
        let existingCandidate = null;
        if (candidateData.email) {
          existingCandidate = await db.prepare(
            "SELECT id FROM scraped_candidates WHERE email = ?"
          ).bind(candidateData.email).first();
        }

        if (existingCandidate) {
          console.log(`Candidate with email ${candidateData.email} already exists. Skipping.`);
          existing++;
          candidateIds.push(existingCandidate.id as number);
          continue;
        }

        // Also check in employment_applications to prevent duplicates
        if (candidateData.email) {
          const existingApplication = await db.prepare(
            "SELECT id FROM employment_applications WHERE email = ?"
          ).bind(candidateData.email).first();
          
          if (existingApplication) {
            console.log(`Candidate with email ${candidateData.email} already in intake funnel. Skipping.`);
            existing++;
            continue;
          }
        }

        // Insert new candidate
        const location = [candidateData.city, candidateData.state, candidateData.zipCode]
          .filter(Boolean)
          .join(', ') || null;

        const insertResult = await db.prepare(`
          INSERT INTO scraped_candidates (
            first_name, last_name, email, phone, location,
            certifications, experience_years, availability,
            source, source_url, raw_data, status,
            created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))
        `).bind(
          candidateData.firstName || null,
          candidateData.lastName || null,
          candidateData.email || null,
          candidateData.phone || null,
          location,
          candidateData.certifications ? JSON.stringify(candidateData.certifications) : null,
          candidateData.yearsExperience || null,
          candidateData.availability || candidateData.currentEmploymentStatus || null,
          jobboardName.toLowerCase().replace(/\s+/g, ''),
          profileUrl,
          JSON.stringify(candidateData),
          'new'
        ).run();

        created++;
        const candidateId = insertResult.meta.last_row_id as number;
        candidateIds.push(candidateId);

        // Trigger webhook for scraped candidate
        await triggerWebhook(c.env, "candidate_scraped", {
          candidateId,
          firstName: candidateData.firstName || null,
          lastName: candidateData.lastName || null,
          email: candidateData.email || null,
          phone: candidateData.phone || null,
          location,
          city: candidateData.city || null,
          state: candidateData.state || null,
          zipCode: candidateData.zipCode || null,
          certifications: candidateData.certifications || [],
          yearsExperience: candidateData.yearsExperience || null,
          availability: candidateData.availability || candidateData.currentEmploymentStatus || null,
          skills: candidateData.skills || [],
          source: jobboardName,
          sourceUrl: profileUrl,
          status: 'new',
          createdAt: new Date().toISOString()
        });

      } catch (error: any) {
        console.error(`Error scraping profile ${profileUrl}:`, error);
        failed++;
      }
    }

    console.log('[Scraper] Job complete:', {
      authenticated: isAuthenticated,
      pagesScraped,
      profilesFound: allProfileUrls.length,
      created,
      existing,
      failed
    });

    return c.json({
      success: true,
      message: `Scraped ${pagesScraped} pages with ${allProfileUrls.length} profiles. Created ${created} new candidates, ${existing} skipped (duplicates), ${failed} failed.`,
      results: {
        authenticated: isAuthenticated,
        pagesScraped,
        totalProfiles: allProfileUrls.length,
        created,
        existing,
        failed,
        candidateIds
      },
      sampleData: scrapedCandidates.length > 0 ? scrapedCandidates[0] : null,
      diagnostics: pageDiagnostics
    });

  } catch (error: any) {
    console.error("Error scraping MyCNAJobs:", error);
    return c.json({
      success: false,
      error: error.message || "Failed to scrape page"
    }, 500);
  }
});

// Get all scraped candidates
app.get("/scraped-candidates", async (c) => {
  try {
    const db = c.env.DB;
    const status = c.req.query("status");
    const source = c.req.query("source");

    let query = "SELECT * FROM scraped_candidates WHERE 1=1";
    const bindings: any[] = [];

    if (status) {
      query += " AND status = ?";
      bindings.push(status);
    }

    if (source) {
      query += " AND source = ?";
      bindings.push(source);
    }

    query += " ORDER BY created_at DESC";

    const result = await db.prepare(query).bind(...bindings).all();

    return c.json({
      candidates: result.results.map((c: any) => ({
        id: c.id,
        firstName: c.first_name,
        lastName: c.last_name,
        email: c.email,
        phone: c.phone,
        location: c.location,
        certifications: c.certifications ? JSON.parse(c.certifications) : [],
        experienceYears: c.experience_years,
        availability: c.availability,
        source: c.source,
        sourceUrl: c.source_url,
        status: c.status,
        notes: c.notes,
        createdAt: c.created_at,
        updatedAt: c.updated_at
      }))
    });

  } catch (error: any) {
    console.error("Error fetching candidates:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Update candidate status
app.put("/scraped-candidates/:id", zValidator("json", z.object({
  status: z.string().optional(),
  notes: z.string().optional()
})), async (c) => {
  try {
    const id = c.req.param("id");
    const { status, notes } = c.req.valid("json");
    const db = c.env.DB;

    const updates: string[] = [];
    const bindings: any[] = [];

    if (status) {
      updates.push("status = ?");
      bindings.push(status);
    }

    if (notes !== undefined) {
      updates.push("notes = ?");
      bindings.push(notes);
    }

    updates.push("updated_at = datetime('now')");
    bindings.push(id);

    await db.prepare(
      `UPDATE scraped_candidates SET ${updates.join(', ')} WHERE id = ?`
    ).bind(...bindings).run();

    return c.json({ success: true });

  } catch (error: any) {
    console.error("Error updating candidate:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Import candidate into employment applications
app.post("/scraped-candidates/:id/import", async (c) => {
  try {
    const id = c.req.param("id");
    const db = c.env.DB;
    const jobboardName = c.env.MYCNAJOBS_JOBBOARD_NAME || "MyCNAJobs";

    // Get scraped candidate
    const candidate = await db.prepare(
      "SELECT * FROM scraped_candidates WHERE id = ?"
    ).bind(id).first();

    if (!candidate) {
      return c.json({ error: "Candidate not found" }, 404);
    }

    // Check if already imported
    const existing = await db.prepare(
      "SELECT id FROM employment_applications WHERE email = ?"
    ).bind(candidate.email).first();

    if (existing) {
      return c.json({
        success: false,
        error: "Candidate already exists in applications",
        applicationId: existing.id
      }, 400);
    }

    // Parse certifications and skills
    const certifications = candidate.certifications ? JSON.parse(candidate.certifications as string) : [];
    const hasCNA = certifications.some((c: string) => c.toLowerCase().includes('cna'));

    // Insert into employment_applications
    const result = await db.prepare(`
      INSERT INTO employment_applications (
        first_name, last_name, email, cell_phone,
        current_city, current_state,
        years_experience,
        certification_license,
        cert_active,
        referral_source,
        is_submitted,
        created_at,
        updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, datetime('now'), datetime('now'))
    `).bind(
      candidate.first_name,
      candidate.last_name,
      candidate.email,
      candidate.phone,
      typeof candidate.location === 'string' ? candidate.location.split(',')[0] : null,
      typeof candidate.location === 'string' && candidate.location.includes('SC') ? 'SC' : null,
      candidate.experience_years,
      hasCNA ? 'CNA' : null,
      hasCNA ? 1 : 0,
      `${jobboardName} Scrape`,
      0
    ).run();

    // Mark scraped candidate as imported
    await db.prepare(
      "UPDATE scraped_candidates SET status = 'imported', updated_at = datetime('now') WHERE id = ?"
    ).bind(id).run();

    return c.json({
      success: true,
      applicationId: result.meta.last_row_id,
      message: "Candidate imported successfully"
    });

  } catch (error: any) {
    console.error("Error importing candidate:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Delete scraped candidate
app.delete("/scraped-candidates/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const db = c.env.DB;

    await db.prepare("DELETE FROM scraped_candidates WHERE id = ?").bind(id).run();

    return c.json({ success: true });

  } catch (error: any) {
    console.error("Error deleting candidate:", error);
    return c.json({ error: error.message }, 500);
  }
});

export default app;
