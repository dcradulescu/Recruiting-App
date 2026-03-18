import FirecrawlApp from '@mendable/firecrawl-js';
import { autoImportScrapedCandidates } from '../lib/auto-import-candidates';
import { safeScrape } from '../lib/firecrawl-error-handler';

const MYCNAJOBS_SEARCH_URL = 'https://www.mycnajobs.com/search-results-resumes/?sorting=%3FsearchId%3D%26action%3Dsearch%26sorting_field%3Dactivation_date%26sorting_order%3DDESC&Location_ZipCode%5Bgeo%5D%5Blocation%5D=29607&Location_ZipCode%5Bgeo%5D%5Bradius%5D=30&EmploymentType%5Bmulti_like%5D%5B%5D=826&EmploymentType%5Bmulti_like%5D%5B%5D=827&shiftpreference%5Bmulti_like%5D%5B%5D=867&shiftpreference%5Bmulti_like%5D%5B%5D=868&daypreference%5Bmulti_like%5D%5B%5D=869&daypreference%5Bmulti_like%5D%5B%5D=870&experienceyears%5Bmulti_like%5D%5B%5D=680&experienceyears%5Bmulti_like%5D%5B%5D=680&experienceyears%5Bmulti_like%5D%5B%5D=681&experienceyears%5Bmulti_like%5D%5B%5D=682&experienceyears%5Bmulti_like%5D%5B%5D=683&gender%5Bmulti_like%5D%5B%5D=&FirstName%5Bequal%5D=&LastName%5Bequal%5D=';

// Helper function to perform login to MyCNAJobs
async function loginToMyCNAJobs(
  firecrawl: FirecrawlApp,
  email: string,
  password: string
): Promise<void> {
  console.log('[Scheduled Auth] Starting MyCNAJobs authentication flow...');
  
  // Step 1: Logout first to clear any existing session
  console.log('[Scheduled Auth] Step 1: Logging out to clear session...');
  try {
    await safeScrape(firecrawl, 'https://www.mycnajobs.com/logout', {
      formats: ['markdown'],
      waitFor: 2000
    }, { maxRetries: 2 });
    console.log('[Scheduled Auth] Logout successful');
  } catch (error: any) {
    console.log('[Scheduled Auth] Logout failed or not needed:', error.message);
  }

  // Step 2: Navigate to login page and authenticate
  console.log('[Scheduled Auth] Step 2: Navigating to login page...');
  await safeScrape(firecrawl, 'https://www.mycnajobs.com/login', {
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

  console.log('[Scheduled Auth] Login completed. Session established.');
}

interface CandidateData {
  first_name: string;
  last_name: string;
  email: string | null;
  phone: string | null;
  location: string | null;
  certifications: string | null;
  years_experience: number | null;
  shift_preferences: string | null;
  availability: string | null;
  profile_url: string | null;
}

export async function runScheduledMyCNAJobsScraper(env: Env): Promise<void> {
  console.log('[Scheduled] Starting MyCNAJobs scraper at', new Date().toISOString());
  
  try {
    const apiKey = env.FIRECRAWL_API_KEY;
    if (!apiKey) {
      console.error('[Scheduled] FIRECRAWL_API_KEY not configured');
      return;
    }

    const firecrawl = new FirecrawlApp({ apiKey });
    const db = env.DB;

    const email = env.MYCNAJOBS_EMAIL;
    const password = env.MYCNAJOBS_PASSWORD;

    // Perform authentication if credentials are available
    if (email && password) {
      try {
        await loginToMyCNAJobs(firecrawl, email, password);
        console.log('[Scheduled] Authentication successful');
      } catch (error: any) {
        console.error('[Scheduled Auth] Login failed:', error.message);
        console.log('[Scheduled] Proceeding without authentication...');
      }
    } else {
      console.log('[Scheduled] No credentials configured, scraping without authentication');
    }

    console.log('[Scheduled] Scraping URL:', MYCNAJOBS_SEARCH_URL);

    // Scrape the search results page with error handling
    const scrapeResult = await safeScrape(firecrawl, MYCNAJOBS_SEARCH_URL, {
      formats: ['markdown', 'html'],
      onlyMainContent: true,
      waitFor: 3000
    });

    if (!scrapeResult || !scrapeResult.markdown) {
      console.error('[Scheduled] Scrape failed or returned no content');
      return;
    }

    const markdown = scrapeResult.markdown || '';
    const html = scrapeResult.html || '';

    console.log('[Scheduled] Scrape successful, parsing candidates...');

    // Parse candidates from the scraped content
    const candidates = parseCandidatesFromContent(markdown, html);
    
    console.log('[Scheduled] Found', candidates.length, 'candidate profiles');

    let created = 0;
    let existing = 0;
    let errors: string[] = [];

    // Store candidates in database
    for (const candidate of candidates) {
      try {
        // Check if candidate already exists
        const existingCandidate = await db.prepare(`
          SELECT id FROM scraped_candidates 
          WHERE email = ? OR (first_name = ? AND last_name = ?)
        `).bind(
          candidate.email,
          candidate.first_name,
          candidate.last_name
        ).first();

        if (existingCandidate) {
          existing++;
          continue;
        }

        // Insert new candidate
        await db.prepare(`
          INSERT INTO scraped_candidates (
            source, first_name, last_name, email, phone,
            city, state, certifications, years_experience,
            shift_preferences, availability, profile_url,
            source_url, scraped_at, created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'), datetime('now'))
        `).bind(
          'mycnajobs_auto',
          candidate.first_name,
          candidate.last_name,
          candidate.email,
          candidate.phone,
          typeof candidate.location === 'string' ? candidate.location.split(',')[0] : null,
          typeof candidate.location === 'string' && candidate.location.includes('SC') ? 'SC' : null,
          candidate.certifications,
          candidate.years_experience,
          candidate.shift_preferences,
          candidate.availability,
          candidate.profile_url,
          MYCNAJOBS_SEARCH_URL
        ).run();

        created++;
      } catch (err: any) {
        const errorMsg = `Failed to save candidate ${candidate.first_name} ${candidate.last_name}: ${err.message}`;
        console.error('[Scheduled]', errorMsg);
        errors.push(errorMsg);
      }
    }

    console.log('[Scheduled] Scraping complete:', {
      totalFound: candidates.length,
      created,
      existing,
      errors: errors.length
    });

    // Auto-import scraped candidates into main candidates table
    console.log('[Scheduled] Starting auto-import of scraped candidates...');
    const importResult = await autoImportScrapedCandidates(db, 30); // Minimum quality score of 30

    console.log('[Scheduled] Auto-import complete:', importResult);

    // Log the scraping activity
    await db.prepare(`
      INSERT INTO activity_log (
        application_id, action, notes, created_at
      ) VALUES (NULL, 'automated_mycnajobs_scrape', ?, datetime('now'))
    `).bind(
      JSON.stringify({
        timestamp: new Date().toISOString(),
        url: MYCNAJOBS_SEARCH_URL,
        scrapeResults: { totalFound: candidates.length, created, existing, errors },
        importResults: importResult
      })
    ).run();

  } catch (error: any) {
    console.error('[Scheduled] Error running MyCNAJobs scraper:', error);
    
    // Log the error
    try {
      await env.DB.prepare(`
        INSERT INTO activity_log (
          application_id, action, notes, created_at
        ) VALUES (NULL, 'automated_mycnajobs_scrape_error', ?, datetime('now'))
      `).bind(
        JSON.stringify({
          timestamp: new Date().toISOString(),
          error: error.message,
          stack: error.stack
        })
      ).run();
    } catch (logError) {
      console.error('[Scheduled] Failed to log error:', logError);
    }
  }
}

function parseCandidatesFromContent(markdown: string, html: string): CandidateData[] {
  const candidates: CandidateData[] = [];
  
  // Parse candidate profiles from markdown
  // MyCNAJobs search results typically show candidate cards with:
  // - Name
  // - Location
  // - Certifications
  // - Experience
  // - Contact info (if available)
  
  // Split by common delimiters and look for candidate patterns
  const lines = markdown.split('\n');
  let currentCandidate: Partial<CandidateData> = {};
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    
    // Look for name patterns (typically bold or heading)
    if (line.match(/^#+\s+([A-Z][a-z]+\s+[A-Z][a-z]+)/)) {
      // Save previous candidate if exists
      if (currentCandidate.first_name && currentCandidate.last_name) {
        candidates.push(currentCandidate as CandidateData);
      }
      
      // Start new candidate
      const nameMatch = line.match(/([A-Z][a-z]+)\s+([A-Z][a-z]+)/);
      if (nameMatch) {
        currentCandidate = {
          first_name: nameMatch[1],
          last_name: nameMatch[2],
          email: null,
          phone: null,
          location: null,
          certifications: null,
          years_experience: null,
          shift_preferences: null,
          availability: null,
          profile_url: null
        };
      }
    }
    
    // Look for email
    const emailMatch = line.match(/([a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+\.[a-zA-Z0-9_-]+)/);
    if (emailMatch && currentCandidate.first_name) {
      currentCandidate.email = emailMatch[1];
    }
    
    // Look for phone
    const phoneMatch = line.match(/(\d{3}[-.\s]?\d{3}[-.\s]?\d{4})/);
    if (phoneMatch && currentCandidate.first_name) {
      currentCandidate.phone = phoneMatch[1];
    }
    
    // Look for location
    if (line.match(/location|city|state/i) && lines[i + 1]) {
      const locationLine = lines[i + 1].trim();
      if (locationLine && currentCandidate.first_name) {
        currentCandidate.location = locationLine;
      }
    }
    
    // Look for certifications
    if (line.match(/certification|cna|cpr|first aid/i)) {
      const certs: string[] = [];
      if (line.includes('CNA')) certs.push('CNA');
      if (line.includes('CPR')) certs.push('CPR');
      if (line.includes('First Aid')) certs.push('First Aid');
      if (certs.length > 0 && currentCandidate.first_name) {
        currentCandidate.certifications = JSON.stringify(certs);
      }
    }
    
    // Look for experience years
    const expMatch = line.match(/(\d+)\+?\s*years?\s*(?:of\s*)?experience/i);
    if (expMatch && currentCandidate.first_name) {
      currentCandidate.years_experience = parseInt(expMatch[1]);
    }
    
    // Look for profile URL in HTML
    if (currentCandidate.first_name && !currentCandidate.profile_url) {
      const profileMatch = html.match(new RegExp(`href="([^"]*(?:profile|resume|candidate)[^"]*)"`, 'i'));
      if (profileMatch) {
        currentCandidate.profile_url = profileMatch[1];
      }
    }
  }
  
  // Add last candidate
  if (currentCandidate.first_name && currentCandidate.last_name) {
    candidates.push(currentCandidate as CandidateData);
  }
  
  return candidates;
}
