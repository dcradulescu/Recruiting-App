/**
 * ATS Scraper Service
 * Scrapes job applicants from MyCNAJobs ATS system hourly
 * These are candidates who have applied to YOUR specific job postings
 */

import Firecrawl from "@mendable/firecrawl-js";
import { safeScrape } from "../lib/firecrawl-error-handler";
import { triggerWebhook } from "../routes/webhooks";

interface ATSScraperConfig {
  isEnabled: boolean;
  scrapeIntervalMinutes: number;
  atsUrl: string;
  lastRunAt: string | null;
}

interface ATSScraperResult {
  success: boolean;
  applicantsFound: number;
  applicantsCreated: number;
  applicantsUpdated: number;
  applicantsSkipped: number;
  errorMessage?: string;
}

export class ATSScraper {
  constructor(
    private db: D1Database,
    private env: Env
  ) {}

  /**
   * Get the current ATS scraper configuration
   */
  async getConfig(): Promise<ATSScraperConfig | null> {
    const result = await this.db.prepare(
      "SELECT * FROM ats_scraping_config ORDER BY id DESC LIMIT 1"
    ).first();

    if (!result) return null;

    return {
      isEnabled: Boolean(result.is_enabled),
      scrapeIntervalMinutes: result.scrape_interval_minutes as number,
      atsUrl: result.ats_url as string,
      lastRunAt: result.last_run_at as string | null
    };
  }

  /**
   * Update scraper configuration
   */
  async updateConfig(config: Partial<ATSScraperConfig>): Promise<void> {
    const updates: string[] = [];
    const bindings: any[] = [];

    if (config.isEnabled !== undefined) {
      updates.push("is_enabled = ?");
      bindings.push(config.isEnabled ? 1 : 0);
    }

    if (config.scrapeIntervalMinutes !== undefined) {
      updates.push("scrape_interval_minutes = ?");
      bindings.push(config.scrapeIntervalMinutes);
    }

    if (config.atsUrl) {
      updates.push("ats_url = ?");
      bindings.push(config.atsUrl);
    }

    updates.push("updated_at = datetime('now')");

    await this.db.prepare(
      `UPDATE ats_scraping_config SET ${updates.join(', ')} WHERE id = (SELECT id FROM ats_scraping_config ORDER BY id DESC LIMIT 1)`
    ).bind(...bindings).run();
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

    console.log('[ATS Auth] Starting MyCNAJobs authentication...');
    
    // Logout first to clear session
    try {
      await safeScrape(firecrawl, 'https://www.mycnajobs.com/logout', {
        formats: ['markdown'],
        waitFor: 2000
      }, { maxRetries: 2 });
    } catch (error) {
      console.log('[ATS Auth] Logout skipped');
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

    console.log('[ATS Auth] Login completed');
  }

  /**
   * Run the ATS scraper
   */
  async run(): Promise<ATSScraperResult> {
    const config = await this.getConfig();
    
    if (!config) {
      return {
        success: false,
        applicantsFound: 0,
        applicantsCreated: 0,
        applicantsUpdated: 0,
        applicantsSkipped: 0,
        errorMessage: "ATS scraper not configured"
      };
    }

    if (!config.isEnabled) {
      return {
        success: false,
        applicantsFound: 0,
        applicantsCreated: 0,
        applicantsUpdated: 0,
        applicantsSkipped: 0,
        errorMessage: "ATS scraper is disabled"
      };
    }

    if (!this.env.FIRECRAWL_API_KEY) {
      return {
        success: false,
        applicantsFound: 0,
        applicantsCreated: 0,
        applicantsUpdated: 0,
        applicantsSkipped: 0,
        errorMessage: "Firecrawl API key not configured"
      };
    }

    const runDate = new Date().toISOString();
    let applicantsFound = 0;
    let applicantsCreated = 0;
    let applicantsUpdated = 0;
    let applicantsSkipped = 0;
    let errorMessage = "";

    try {
      const firecrawl = new Firecrawl({ apiKey: this.env.FIRECRAWL_API_KEY });

      // Login to MyCNAJobs
      await this.loginToMyCNAJobs(firecrawl);

      console.log('[ATS Scraper] Scraping ATS URL:', config.atsUrl);

      // Scrape the ATS page
      const atsResult = await safeScrape(firecrawl, config.atsUrl, {
        formats: [
          'markdown',
          {
            type: 'json',
            prompt: `Extract all job applicant information from this ATS page. For each applicant, extract:
- Full name (first and last name)
- Email address
- Phone number
- Location (city, state, zip)
- Application date
- Current ATS status
- Job applied for
- Certifications (CNA, CPR, BLS, etc.)
- Years of experience
- Any other relevant applicant information

Return an array of all applicants found on this page.`,
            schema: {
              type: 'object',
              properties: {
                applicants: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      firstName: { type: 'string' },
                      lastName: { type: 'string' },
                      email: { type: 'string' },
                      phone: { type: 'string' },
                      city: { type: 'string' },
                      state: { type: 'string' },
                      zipCode: { type: 'string' },
                      applicationDate: { type: 'string' },
                      atsStatus: { type: 'string' },
                      jobTitle: { type: 'string' },
                      certifications: {
                        type: 'array',
                        items: { type: 'string' }
                      },
                      yearsExperience: { type: 'number' }
                    }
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

      const applicants = (atsResult.json as any)?.applicants || [];
      applicantsFound = applicants.length;

      console.log(`[ATS Scraper] Found ${applicantsFound} applicants`);

      // Process each applicant
      for (const applicant of applicants) {
        try {
          // Check if applicant already exists by email
          const existing = await this.db.prepare(
            "SELECT id FROM employment_applications WHERE email = ?"
          ).bind(applicant.email).first();

          if (existing) {
            // Update existing applicant
            await this.db.prepare(`
              UPDATE employment_applications 
              SET 
                updated_at = datetime('now'),
                pipeline_stage = COALESCE(pipeline_stage, 'application')
              WHERE id = ?
            `).bind(existing.id).run();
            
            applicantsUpdated++;
            console.log(`[ATS Scraper] Updated existing applicant: ${applicant.email}`);
          } else {
            // Create new applicant
            const result = await this.db.prepare(`
              INSERT INTO employment_applications (
                first_name, last_name, email, phone,
                current_city, current_state, current_zip,
                certification_license, cert_active,
                years_experience,
                referral_source, pipeline_stage, application_completed_at,
                is_submitted, created_at, updated_at
              ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), 1, datetime('now'), datetime('now'))
            `).bind(
              applicant.firstName || null,
              applicant.lastName || null,
              applicant.email || null,
              applicant.phone || null,
              applicant.city || null,
              applicant.state || null,
              applicant.zipCode || null,
              applicant.certifications && applicant.certifications.length > 0 ? applicant.certifications[0] : null,
              applicant.certifications && applicant.certifications.length > 0 ? 1 : 0,
              applicant.yearsExperience || null,
              'MyCNAJobs ATS',
              'application',
              1
            ).run();

            const applicationId = result.meta.last_row_id as number;
            applicantsCreated++;

            console.log(`[ATS Scraper] Created new applicant: ${applicant.email}`);

            // Trigger webhook for new ATS applicant
            await triggerWebhook(this.env, "application_submitted", {
              applicationId,
              firstName: applicant.firstName || null,
              lastName: applicant.lastName || null,
              email: applicant.email || null,
              phone: applicant.phone || null,
              city: applicant.city || null,
              state: applicant.state || null,
              zipCode: applicant.zipCode || null,
              certifications: applicant.certifications || [],
              yearsExperience: applicant.yearsExperience || null,
              source: 'MyCNAJobs ATS',
              pipelineStage: 'application',
              submittedAt: new Date().toISOString()
            });
          }
        } catch (error: any) {
          console.error(`[ATS Scraper] Error processing applicant:`, error);
          applicantsSkipped++;
        }
      }

      // Update last run timestamp
      await this.db.prepare(
        "UPDATE ats_scraping_config SET last_run_at = datetime('now') WHERE id = (SELECT id FROM ats_scraping_config ORDER BY id DESC LIMIT 1)"
      ).run();

      // Record history
      await this.db.prepare(`
        INSERT INTO ats_scraping_history (
          run_date, applicants_found, applicants_created, applicants_updated,
          applicants_skipped, completed_at, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, datetime('now'), datetime('now'), datetime('now'))
      `).bind(
        runDate,
        applicantsFound,
        applicantsCreated,
        applicantsUpdated,
        applicantsSkipped
      ).run();

      return {
        success: true,
        applicantsFound,
        applicantsCreated,
        applicantsUpdated,
        applicantsSkipped
      };

    } catch (error: any) {
      errorMessage = error.message || "Unknown error";
      console.error('[ATS Scraper] Error:', errorMessage);

      // Record failed run in history
      await this.db.prepare(`
        INSERT INTO ats_scraping_history (
          run_date, applicants_found, applicants_created, applicants_updated,
          applicants_skipped, error_message, completed_at, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'), datetime('now'))
      `).bind(
        runDate,
        applicantsFound,
        applicantsCreated,
        applicantsUpdated,
        applicantsSkipped,
        errorMessage
      ).run();

      return {
        success: false,
        applicantsFound,
        applicantsCreated,
        applicantsUpdated,
        applicantsSkipped,
        errorMessage
      };
    }
  }

  /**
   * Get scraping history
   */
  async getHistory(limit: number = 50): Promise<any[]> {
    const results = await this.db.prepare(
      "SELECT * FROM ats_scraping_history ORDER BY run_date DESC LIMIT ?"
    ).bind(limit).all();

    return results.results.map((r: any) => ({
      id: r.id,
      runDate: r.run_date,
      applicantsFound: r.applicants_found,
      applicantsCreated: r.applicants_created,
      applicantsUpdated: r.applicants_updated,
      applicantsSkipped: r.applicants_skipped,
      errorMessage: r.error_message,
      completedAt: r.completed_at,
      createdAt: r.created_at
    }));
  }
}
