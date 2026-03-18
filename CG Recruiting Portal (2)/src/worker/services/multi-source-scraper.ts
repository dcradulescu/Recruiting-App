/**
 * Multi-Source Scraper Service
 * Generic scraper that can scrape from any configured website with authentication
 */

import Firecrawl from "@mendable/firecrawl-js";
import { safeScrape } from "../lib/firecrawl-error-handler";
import { triggerWebhook } from "../routes/webhooks";

interface ScrapingSource {
  id: number;
  name: string;
  description: string | null;
  sourceType: string;
  baseUrl: string;
  loginUrl: string | null;
  scrapingUrl: string;
  username: string | null;
  password: string | null;
  apiKey: string | null;
  isEnabled: boolean;
  scrapeFrequency: string;
  scrapeIntervalMinutes: number;
  lastScrapedAt: string | null;
  nextScrapeAt: string | null;
  maxResultsPerRun: number;
  authenticationType: string;
  authConfig: string | null;
  fieldMappings: string | null;
}

interface ScrapingResult {
  success: boolean;
  candidatesFound: number;
  candidatesCreated: number;
  candidatesUpdated: number;
  candidatesSkipped: number;
  errorMessage?: string;
}

export class MultiSourceScraper {
  constructor(
    private db: D1Database,
    private env: Env
  ) {}

  /**
   * Get all scraping sources
   */
  async getAllSources(): Promise<ScrapingSource[]> {
    const results = await this.db.prepare(
      "SELECT * FROM scraping_sources ORDER BY name"
    ).all();

    return results.results.map((r: any) => this.mapSourceFromDb(r));
  }

  /**
   * Get enabled scraping sources
   */
  async getEnabledSources(): Promise<ScrapingSource[]> {
    const results = await this.db.prepare(
      "SELECT * FROM scraping_sources WHERE is_enabled = 1 ORDER BY name"
    ).all();

    return results.results.map((r: any) => this.mapSourceFromDb(r));
  }

  /**
   * Get single source by ID
   */
  async getSource(id: number): Promise<ScrapingSource | null> {
    const result = await this.db.prepare(
      "SELECT * FROM scraping_sources WHERE id = ?"
    ).bind(id).first();

    if (!result) return null;
    return this.mapSourceFromDb(result);
  }

  /**
   * Create new scraping source
   */
  async createSource(data: Partial<ScrapingSource>): Promise<number> {
    const result = await this.db.prepare(`
      INSERT INTO scraping_sources (
        name, description, source_type, base_url, login_url, scraping_url,
        username, password, api_key, is_enabled, scrape_frequency,
        scrape_interval_minutes, max_results_per_run, authentication_type,
        auth_config, field_mappings, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))
    `).bind(
      data.name,
      data.description || null,
      data.sourceType || 'job_board',
      data.baseUrl,
      data.loginUrl || null,
      data.scrapingUrl,
      data.username || null,
      data.password || null,
      data.apiKey || null,
      data.isEnabled ? 1 : 0,
      data.scrapeFrequency || 'hourly',
      data.scrapeIntervalMinutes || 60,
      data.maxResultsPerRun || 50,
      data.authenticationType || 'form',
      data.authConfig || null,
      data.fieldMappings || null
    ).run();

    return result.meta.last_row_id as number;
  }

  /**
   * Update scraping source
   */
  async updateSource(id: number, data: Partial<ScrapingSource>): Promise<void> {
    const updates: string[] = [];
    const bindings: any[] = [];

    if (data.name !== undefined) {
      updates.push("name = ?");
      bindings.push(data.name);
    }

    if (data.description !== undefined) {
      updates.push("description = ?");
      bindings.push(data.description);
    }

    if (data.sourceType !== undefined) {
      updates.push("source_type = ?");
      bindings.push(data.sourceType);
    }

    if (data.baseUrl !== undefined) {
      updates.push("base_url = ?");
      bindings.push(data.baseUrl);
    }

    if (data.loginUrl !== undefined) {
      updates.push("login_url = ?");
      bindings.push(data.loginUrl);
    }

    if (data.scrapingUrl !== undefined) {
      updates.push("scraping_url = ?");
      bindings.push(data.scrapingUrl);
    }

    if (data.username !== undefined) {
      updates.push("username = ?");
      bindings.push(data.username);
    }

    if (data.password !== undefined) {
      updates.push("password = ?");
      bindings.push(data.password);
    }

    if (data.apiKey !== undefined) {
      updates.push("api_key = ?");
      bindings.push(data.apiKey);
    }

    if (data.isEnabled !== undefined) {
      updates.push("is_enabled = ?");
      bindings.push(data.isEnabled ? 1 : 0);
    }

    if (data.scrapeFrequency !== undefined) {
      updates.push("scrape_frequency = ?");
      bindings.push(data.scrapeFrequency);
    }

    if (data.scrapeIntervalMinutes !== undefined) {
      updates.push("scrape_interval_minutes = ?");
      bindings.push(data.scrapeIntervalMinutes);
    }

    if (data.maxResultsPerRun !== undefined) {
      updates.push("max_results_per_run = ?");
      bindings.push(data.maxResultsPerRun);
    }

    if (data.authenticationType !== undefined) {
      updates.push("authentication_type = ?");
      bindings.push(data.authenticationType);
    }

    if (data.authConfig !== undefined) {
      updates.push("auth_config = ?");
      bindings.push(data.authConfig);
    }

    if (data.fieldMappings !== undefined) {
      updates.push("field_mappings = ?");
      bindings.push(data.fieldMappings);
    }

    if (updates.length === 0) return;

    updates.push("updated_at = datetime('now')");
    bindings.push(id);

    await this.db.prepare(
      `UPDATE scraping_sources SET ${updates.join(', ')} WHERE id = ?`
    ).bind(...bindings).run();
  }

  /**
   * Delete scraping source
   */
  async deleteSource(id: number): Promise<void> {
    await this.db.prepare("DELETE FROM scraping_sources WHERE id = ?").bind(id).run();
    await this.db.prepare("DELETE FROM scraping_source_history WHERE source_id = ?").bind(id).run();
  }

  /**
   * Perform authentication for a source
   */
  private async authenticateSource(
    firecrawl: Firecrawl,
    source: ScrapingSource
  ): Promise<void> {
    if (!source.loginUrl || !source.username || !source.password) {
      return; // No authentication needed
    }

    console.log(`[Multi-Source] Authenticating to ${source.name}...`);

    // Parse auth config if provided
    let authConfig: any = {};
    if (source.authConfig) {
      try {
        authConfig = JSON.parse(source.authConfig);
      } catch (e) {
        console.warn('[Multi-Source] Invalid auth config JSON');
      }
    }

    const usernameSelector = authConfig.usernameSelector || 'input[name="log"], input[name="email"], input[name="username"], input[type="email"]';
    const passwordSelector = authConfig.passwordSelector || 'input[name="pwd"], input[name="password"], input[type="password"]';
    const submitSelector = authConfig.submitSelector || 'button[type="submit"], input[type="submit"]';

    try {
      // Logout first if logout URL provided
      if (authConfig.logoutUrl) {
        try {
          await safeScrape(firecrawl, authConfig.logoutUrl, {
            formats: ['markdown'],
            waitFor: 2000
          }, { maxRetries: 2 });
        } catch (e) {
          console.log('[Multi-Source] Logout skipped');
        }
      }

      // Perform login
      await safeScrape(firecrawl, source.loginUrl, {
        formats: ['markdown'],
        actions: [
          { type: 'wait', milliseconds: 2000 },
          { type: 'write', text: source.username, selector: usernameSelector },
          { type: 'write', text: source.password, selector: passwordSelector },
          { type: 'click', selector: submitSelector },
          { type: 'wait', milliseconds: 3000 }
        ],
        waitFor: 5000
      });

      console.log(`[Multi-Source] Authentication successful for ${source.name}`);
    } catch (error: any) {
      console.error(`[Multi-Source] Authentication failed for ${source.name}:`, error.message);
      throw new Error(`Authentication failed: ${error.message}`);
    }
  }

  /**
   * Run scraping for a specific source
   */
  async scrapeSource(sourceId: number): Promise<ScrapingResult> {
    const source = await this.getSource(sourceId);
    
    if (!source) {
      return {
        success: false,
        candidatesFound: 0,
        candidatesCreated: 0,
        candidatesUpdated: 0,
        candidatesSkipped: 0,
        errorMessage: "Source not found"
      };
    }

    if (!source.isEnabled) {
      return {
        success: false,
        candidatesFound: 0,
        candidatesCreated: 0,
        candidatesUpdated: 0,
        candidatesSkipped: 0,
        errorMessage: "Source is disabled"
      };
    }

    if (!this.env.FIRECRAWL_API_KEY) {
      return {
        success: false,
        candidatesFound: 0,
        candidatesCreated: 0,
        candidatesUpdated: 0,
        candidatesSkipped: 0,
        errorMessage: "Firecrawl API key not configured"
      };
    }

    const runDate = new Date().toISOString();
    let candidatesFound = 0;
    let candidatesCreated = 0;
    let candidatesUpdated = 0;
    let candidatesSkipped = 0;
    let errorMessage = "";

    try {
      const firecrawl = new Firecrawl({ apiKey: this.env.FIRECRAWL_API_KEY });

      // Authenticate if needed
      if (source.loginUrl && source.username && source.password) {
        await this.authenticateSource(firecrawl, source);
      }

      console.log(`[Multi-Source] Scraping ${source.name} at ${source.scrapingUrl}`);

      // Scrape the page
      const scrapeResult = await safeScrape(firecrawl, source.scrapingUrl, {
        formats: [
          'markdown',
          {
            type: 'json',
            prompt: `Extract all candidate/applicant information from this page. For each person, extract:
- Full name (first and last name)
- Email address (if visible)
- Phone number (if visible)
- Location (city, state, zip)
- Application date or profile date
- Job title or position applied for
- Certifications (CNA, CPR, BLS, etc.)
- Years of experience
- Any other relevant information

Return an array of all candidates/applicants found on this page.`,
            schema: {
              type: 'object',
              properties: {
                candidates: {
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

      const candidates = (scrapeResult.json as any)?.candidates || [];
      candidatesFound = Math.min(candidates.length, source.maxResultsPerRun);

      console.log(`[Multi-Source] Found ${candidatesFound} candidates from ${source.name}`);

      // Process each candidate
      for (let i = 0; i < candidatesFound; i++) {
        const candidate = candidates[i];

        try {
          // Skip if no email
          if (!candidate.email) {
            candidatesSkipped++;
            continue;
          }

          // Check if candidate already exists by email
          const existing = await this.db.prepare(
            "SELECT id FROM employment_applications WHERE email = ?"
          ).bind(candidate.email).first();

          if (existing) {
            // Update existing candidate
            await this.db.prepare(`
              UPDATE employment_applications 
              SET updated_at = datetime('now')
              WHERE id = ?
            `).bind(existing.id).run();
            
            candidatesUpdated++;
            console.log(`[Multi-Source] Updated existing candidate: ${candidate.email}`);
          } else {
            // Create new candidate with application data stored in JSON
            const applicationData = {
              city: candidate.city || null,
              state: candidate.state || null,
              zipCode: candidate.zipCode || null,
              certifications: candidate.certifications || [],
              yearsExperience: candidate.yearsExperience || null,
              jobTitle: candidate.jobTitle || null,
              applicationDate: candidate.applicationDate || null,
              scrapedFrom: source.name,
              scrapedAt: new Date().toISOString()
            };

            const result = await this.db.prepare(`
              INSERT INTO employment_applications (
                first_name, last_name, email, phone,
                referral_source, status, application_data,
                is_submitted, created_at, updated_at
              ) VALUES (?, ?, ?, ?, ?, ?, ?, 1, datetime('now'), datetime('now'))
            `).bind(
              candidate.firstName || null,
              candidate.lastName || null,
              candidate.email || null,
              candidate.phone || null,
              source.name,
              'contact',
              JSON.stringify(applicationData)
            ).run();

            const applicationId = result.meta.last_row_id as number;
            candidatesCreated++;

            console.log(`[Multi-Source] Created new candidate: ${candidate.email}`);

            // Trigger webhook for new candidate
            await triggerWebhook(this.env, "candidate_scraped", {
              applicationId,
              firstName: candidate.firstName || null,
              lastName: candidate.lastName || null,
              email: candidate.email || null,
              phone: candidate.phone || null,
              applicationData,
              source: source.name,
              status: 'contact',
              scrapedAt: new Date().toISOString()
            });
          }
        } catch (error: any) {
          console.error(`[Multi-Source] Error processing candidate:`, error);
          candidatesSkipped++;
        }
      }

      // Update last scraped timestamp
      await this.db.prepare(
        "UPDATE scraping_sources SET last_scraped_at = datetime('now'), updated_at = datetime('now') WHERE id = ?"
      ).bind(sourceId).run();

      // Record history
      await this.db.prepare(`
        INSERT INTO scraping_source_history (
          source_id, run_date, candidates_found, candidates_created, candidates_updated,
          candidates_skipped, completed_at, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'), datetime('now'))
      `).bind(
        sourceId,
        runDate,
        candidatesFound,
        candidatesCreated,
        candidatesUpdated,
        candidatesSkipped
      ).run();

      return {
        success: true,
        candidatesFound,
        candidatesCreated,
        candidatesUpdated,
        candidatesSkipped
      };

    } catch (error: any) {
      errorMessage = error.message || "Unknown error";
      console.error(`[Multi-Source] Error scraping ${source.name}:`, errorMessage);

      // Record failed run in history
      await this.db.prepare(`
        INSERT INTO scraping_source_history (
          source_id, run_date, candidates_found, candidates_created, candidates_updated,
          candidates_skipped, error_message, completed_at, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'), datetime('now'))
      `).bind(
        sourceId,
        runDate,
        candidatesFound,
        candidatesCreated,
        candidatesUpdated,
        candidatesSkipped,
        errorMessage
      ).run();

      return {
        success: false,
        candidatesFound,
        candidatesCreated,
        candidatesUpdated,
        candidatesSkipped,
        errorMessage
      };
    }
  }

  /**
   * Get scraping history for a source
   */
  async getHistory(sourceId: number, limit: number = 50): Promise<any[]> {
    const results = await this.db.prepare(
      "SELECT * FROM scraping_source_history WHERE source_id = ? ORDER BY run_date DESC LIMIT ?"
    ).bind(sourceId, limit).all();

    return results.results.map((r: any) => ({
      id: r.id,
      sourceId: r.source_id,
      runDate: r.run_date,
      candidatesFound: r.candidates_found,
      candidatesCreated: r.candidates_created,
      candidatesUpdated: r.candidates_updated,
      candidatesSkipped: r.candidates_skipped,
      errorMessage: r.error_message,
      completedAt: r.completed_at,
      createdAt: r.created_at
    }));
  }

  /**
   * Map database row to ScrapingSource object
   */
  private mapSourceFromDb(row: any): ScrapingSource {
    return {
      id: row.id,
      name: row.name,
      description: row.description,
      sourceType: row.source_type,
      baseUrl: row.base_url,
      loginUrl: row.login_url,
      scrapingUrl: row.scraping_url,
      username: row.username,
      password: row.password,
      apiKey: row.api_key,
      isEnabled: Boolean(row.is_enabled),
      scrapeFrequency: row.scrape_frequency,
      scrapeIntervalMinutes: row.scrape_interval_minutes,
      lastScrapedAt: row.last_scraped_at,
      nextScrapeAt: row.next_scrape_at,
      maxResultsPerRun: row.max_results_per_run,
      authenticationType: row.authentication_type,
      authConfig: row.auth_config,
      fieldMappings: row.field_mappings
    };
  }
}
