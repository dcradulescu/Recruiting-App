/**
 * Daily automated scraping service
 * Runs once per day at midnight to scrape new candidates from MyCNAJobs
 */

import Firecrawl from "@mendable/firecrawl-js";
import { safeScrape, batchScrapeWithRateLimit } from "../lib/firecrawl-error-handler";
import { triggerWebhook } from "../routes/webhooks";

interface DailyScraperConfig {
  isEnabled: boolean;
  dailyLimit: number;
  monthlyViewLimit: number;
  searchUrl: string;
  lastRunAt: string | null;
}

interface ScraperResult {
  success: boolean;
  candidatesScraped: number;
  candidatesCreated: number;
  candidatesSkipped: number;
  viewsUsed: number;
  errorMessage?: string;
}

export class DailyScraper {
  constructor(
    private db: D1Database,
    private env: Env
  ) {}

  /**
   * Get the current scraper configuration
   */
  async getConfig(): Promise<DailyScraperConfig | null> {
    const result = await this.db.prepare(
      "SELECT * FROM daily_scraping_config ORDER BY id DESC LIMIT 1"
    ).first();

    if (!result) return null;

    return {
      isEnabled: Boolean(result.is_enabled),
      dailyLimit: result.daily_limit as number,
      monthlyViewLimit: result.monthly_view_limit as number,
      searchUrl: result.search_url as string,
      lastRunAt: result.last_run_at as string | null
    };
  }

  /**
   * Check how many views have been used this month
   */
  async getMonthlyViewCount(): Promise<number> {
    const firstOfMonth = new Date();
    firstOfMonth.setDate(1);
    firstOfMonth.setHours(0, 0, 0, 0);
    
    const result = await this.db.prepare(`
      SELECT SUM(views_used) as total
      FROM daily_scraping_history
      WHERE run_date >= date('now', 'start of month')
    `).first();

    return (result?.total as number) || 0;
  }

  /**
   * Helper function to perform login to MyCNAJobs
   */
  private async loginToMyCNAJobs(firecrawl: Firecrawl): Promise<void> {
    const email = this.env.MYCNAJOBS_EMAIL;
    const password = this.env.MYCNAJOBS_PASSWORD;

    if (!email || !password) {
      throw new Error("MyCNAJobs credentials not configured");
    }

    console.log('[DailyScraper] Logging into MyCNAJobs...');

    // Logout first to clear session
    try {
      await safeScrape(firecrawl, 'https://www.mycnajobs.com/logout', {
        formats: ['markdown'],
        waitFor: 2000
      }, { maxRetries: 2 });
    } catch (error) {
      console.log('[DailyScraper] Logout skipped');
    }

    // Login
    await safeScrape(firecrawl, 'https://www.mycnajobs.com/login', {
      formats: ['markdown'],
      actions: [
        { type: 'wait', milliseconds: 2000 },
        { type: 'write', text: email, selector: 'input[name="log"]' },
        { type: 'write', text: password, selector: 'input[name="pwd"]' },
        { type: 'click', selector: 'button[type="submit"]' },
        { type: 'wait', milliseconds: 3000 }
      ],
      waitFor: 5000
    });

    console.log('[DailyScraper] Login successful');
  }

  /**
   * Scrape a limited number of new candidates
   */
  async scrapeCandidates(limit: number): Promise<ScraperResult> {
    const config = await this.getConfig();
    
    if (!config) {
      throw new Error("Scraper configuration not found");
    }

    if (!config.isEnabled) {
      return {
        success: false,
        candidatesScraped: 0,
        candidatesCreated: 0,
        candidatesSkipped: 0,
        viewsUsed: 0,
        errorMessage: "Scraper is disabled"
      };
    }

    // Check monthly limit
    const monthlyViews = await this.getMonthlyViewCount();
    const viewsRemaining = config.monthlyViewLimit - monthlyViews;

    if (viewsRemaining <= 0) {
      return {
        success: false,
        candidatesScraped: 0,
        candidatesCreated: 0,
        candidatesSkipped: 0,
        viewsUsed: 0,
        errorMessage: `Monthly view limit reached (${config.monthlyViewLimit}/${config.monthlyViewLimit})`
      };
    }

    // Don't exceed remaining monthly views
    const scrapingLimit = Math.min(limit, viewsRemaining);
    console.log(`[DailyScraper] Scraping up to ${scrapingLimit} candidates (${viewsRemaining} views remaining this month)`);

    const firecrawl = new Firecrawl({ apiKey: this.env.FIRECRAWL_API_KEY });

    try {
      // Login
      await this.loginToMyCNAJobs(firecrawl);

      // Scrape search results to get profile URLs
      console.log('[DailyScraper] Scraping search page:', config.searchUrl);
      
      const searchResult = await safeScrape(firecrawl, config.searchUrl, {
        formats: [
          "links",
          {
            type: "json",
            prompt: "Extract all candidate profile URLs from this search results page. Return an array of URLs.",
            schema: {
              type: "object",
              properties: {
                profileUrls: {
                  type: "array",
                  items: { type: "string" }
                }
              }
            }
          }
        ],
        onlyMainContent: true,
        waitFor: 3000
      });

      // Extract profile URLs
      let profileUrls: string[] = [];
      const searchData = searchResult.json as any;
      
      if (searchData?.profileUrls && Array.isArray(searchData.profileUrls)) {
        profileUrls = searchData.profileUrls;
      }
      
      // Fallback to link filtering
      if (profileUrls.length === 0 && searchResult.links) {
        profileUrls = searchResult.links.filter((link: string) => 
          link.includes('/display-resume/') || 
          link.includes('/resume/')
        );
      }

      profileUrls = [...new Set(profileUrls)]; // Remove duplicates
      console.log(`[DailyScraper] Found ${profileUrls.length} profile URLs`);

      if (profileUrls.length === 0) {
        return {
          success: false,
          candidatesScraped: 0,
          candidatesCreated: 0,
          candidatesSkipped: 0,
          viewsUsed: 0,
          errorMessage: "No candidate profiles found on search page"
        };
      }

      // Filter out candidates we've already viewed
      const alreadyScraped = await this.db.prepare(`
        SELECT source_url FROM scraped_candidates
        WHERE source_url IN (${profileUrls.map(() => '?').join(',')})
      `).bind(...profileUrls).all();

      const scrapedUrls = new Set(alreadyScraped.results.map(r => r.source_url));
      const newProfileUrls = profileUrls.filter(url => !scrapedUrls.has(url));

      console.log(`[DailyScraper] ${newProfileUrls.length} new candidates, ${scrapedUrls.size} already in database`);

      // Limit to daily/monthly quota
      const urlsToScrape = newProfileUrls.slice(0, scrapingLimit);
      console.log(`[DailyScraper] Scraping ${urlsToScrape.length} profiles`);

      if (urlsToScrape.length === 0) {
        return {
          success: true,
          candidatesScraped: 0,
          candidatesCreated: 0,
          candidatesSkipped: profileUrls.length,
          viewsUsed: 0,
          errorMessage: "All candidates on this page have already been viewed"
        };
      }

      // Scrape each profile
      const batchResults = await batchScrapeWithRateLimit(
        firecrawl,
        urlsToScrape,
        {
          formats: [
            {
              type: "json",
              prompt: `Extract all information from this CNA candidate profile. Return: firstName, lastName, email, phone, city, state, zipCode, certifications (array), yearsExperience, availability, skills (array).`,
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
                  certifications: { type: "array", items: { type: "string" } },
                  yearsExperience: { type: "number" },
                  availability: { type: "string" },
                  skills: { type: "array", items: { type: "string" } }
                }
              }
            }
          ],
          onlyMainContent: true,
          waitFor: 3000
        },
        2000, // 2 second delay between requests
        { maxRetries: 2 }
      );

      // Insert candidates into database
      let created = 0;
      let skipped = 0;

      for (const { url: profileUrl, result, error } of batchResults) {
        if (error) {
          console.error(`[DailyScraper] Failed to scrape ${profileUrl}:`, error);
          continue;
        }

        const candidateData: any = result?.json;

        if (!candidateData || (!candidateData.email && !candidateData.phone)) {
          skipped++;
          continue;
        }

        // Check for duplicates by email
        if (candidateData.email) {
          const existing = await this.db.prepare(
            "SELECT id FROM scraped_candidates WHERE email = ?"
          ).bind(candidateData.email).first();

          if (existing) {
            skipped++;
            continue;
          }
        }

        // Insert new candidate
        const location = [candidateData.city, candidateData.state, candidateData.zipCode]
          .filter(Boolean)
          .join(', ') || null;

        const insertResult = await this.db.prepare(`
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
          candidateData.availability || null,
          'mycnajobs',
          profileUrl,
          JSON.stringify(candidateData),
          'new'
        ).run();

        const candidateId = insertResult.meta.last_row_id as number;
        created++;

        // Trigger webhook for scraped candidate
        await triggerWebhook(this.env, "candidate_scraped", {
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
          availability: candidateData.availability || null,
          skills: candidateData.skills || [],
          source: 'MyCNAJobs',
          sourceUrl: profileUrl,
          status: 'new',
          createdAt: new Date().toISOString()
        });
      }

      return {
        success: true,
        candidatesScraped: urlsToScrape.length,
        candidatesCreated: created,
        candidatesSkipped: skipped,
        viewsUsed: urlsToScrape.length // Each profile view counts as one view
      };

    } catch (error: any) {
      console.error('[DailyScraper] Error:', error);
      return {
        success: false,
        candidatesScraped: 0,
        candidatesCreated: 0,
        candidatesSkipped: 0,
        viewsUsed: 0,
        errorMessage: error.message
      };
    }
  }

  /**
   * Run the daily scraping job
   */
  async runDailyJob(): Promise<ScraperResult> {
    console.log('[DailyScraper] Starting daily scraping job');

    const config = await this.getConfig();
    if (!config) {
      throw new Error("Scraper configuration not found");
    }

    const today = new Date().toISOString().split('T')[0];

    // Check if we've already run today
    const todayRun = await this.db.prepare(
      "SELECT id FROM daily_scraping_history WHERE run_date = ?"
    ).bind(today).first();

    if (todayRun) {
      console.log('[DailyScraper] Already ran today, skipping');
      return {
        success: false,
        candidatesScraped: 0,
        candidatesCreated: 0,
        candidatesSkipped: 0,
        viewsUsed: 0,
        errorMessage: "Already ran today"
      };
    }

    // Run the scraping job
    const result = await this.scrapeCandidates(config.dailyLimit);

    // Record the run in history
    await this.db.prepare(`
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
    await this.db.prepare(
      "UPDATE daily_scraping_config SET last_run_at = datetime('now'), updated_at = datetime('now')"
    ).run();

    console.log('[DailyScraper] Daily job complete:', result);
    return result;
  }
}
