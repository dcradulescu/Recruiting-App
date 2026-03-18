import { Hono } from 'hono';
import Firecrawl from '@mendable/firecrawl-js';
import { JSONStorage } from '../utils/json-storage';

const app = new Hono<{ Bindings: Env }>();

/**
 * Extract potential caregiver applicants from job board listings or competitor sites
 */
async function extractLeadsFromContent(content: string): Promise<any[]> {
  const leads: any[] = [];
  
  // Email regex pattern
  const emailPattern = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
  const phonePattern = /(\+?1[-.]?)?\(?([0-9]{3})\)?[-.]?([0-9]{3})[-.]?([0-9]{4})/g;
  
  const emails = content.match(emailPattern) || [];
  const phones = content.match(phonePattern) || [];
  
  // Deduplicate emails
  const uniqueEmails = [...new Set(emails)];
  
  for (const email of uniqueEmails) {
    // Skip generic/system emails
    if (email.includes('noreply') || email.includes('admin') || email.includes('info@')) {
      continue;
    }
    
    leads.push({
      email,
      phone: phones[0] || null, // Associate first phone if available
      source: 'scraped',
      scrapedData: {
        rawContent: content.substring(0, 500) // Store snippet of source
      }
    });
  }
  
  return leads;
}

// ============================================================================
// POST /api/scrape-leads - Scrape leads from target URL
// ============================================================================
app.post('/scrape-leads', async (c) => {
  const apiKey = c.env.FIRECRAWL_API_KEY;
  
  if (!apiKey) {
    return c.json({ error: 'FIRECRAWL_API_KEY not configured' }, 500);
  }

  try {
    const { url, source } = await c.req.json();
    
    if (!url) {
      return c.json({ error: 'URL is required' }, 400);
    }
    
    const firecrawl = new Firecrawl({ apiKey });
    const storage = new JSONStorage(c.env.R2_BUCKET);
    
    // Scrape the target URL
    const result = await firecrawl.scrape(url, {
      formats: ['markdown', 'html'],
      onlyMainContent: true,
      waitFor: 3000,
      timeout: 30000,
    });
    
    // Extract potential leads from content
    const potentialLeads = await extractLeadsFromContent(
      result.markdown + ' ' + (result.html || '')
    );
    
    const results = {
      scraped: 0,
      created: 0,
      existing: 0,
      errors: [] as string[]
    };
    
    results.scraped = potentialLeads.length;
    
    // Create leads in storage
    for (const leadData of potentialLeads) {
      try {
        // Check if lead already exists
        const existing = await storage.query("leads", (r: any) => 
          r.email.toLowerCase() === leadData.email.toLowerCase()
        );
        
        if (existing.length > 0) {
          results.existing++;
          continue;
        }
        
        await storage.create("leads", {
          first_name: null,
          last_name: null,
          email: leadData.email,
          phone: leadData.phone,
          source: source || 'web_scrape',
          source_url: url,
          status: 'new',
          tags: ['scraped', 'unverified'],
          notes: `Scraped from ${url} on ${new Date().toISOString()}`,
          scraped_data: leadData.scrapedData,
          last_contacted_at: null,
          drip_campaign_status: 'not_started',
          drip_campaign_step: 0,
          unsubscribed: false
        });
        
        results.created++;
      } catch (error: any) {
        results.errors.push(`${leadData.email}: ${error.message}`);
      }
    }
    
    return c.json({
      success: true,
      results,
      metadata: result.metadata,
      message: `Scraping complete: ${results.created} new leads created, ${results.existing} already existed`
    });
  } catch (error: any) {
    console.error('Firecrawl scraping error:', error);
    return c.json({ 
      success: false, 
      error: error.message || 'Failed to scrape leads' 
    }, 500);
  }
});

// ============================================================================
// POST /api/scrape-leads/job-boards - Scrape multiple job board sites
// ============================================================================
app.post('/scrape-leads/job-boards', async (c) => {
  const apiKey = c.env.FIRECRAWL_API_KEY;
  
  if (!apiKey) {
    return c.json({ error: 'FIRECRAWL_API_KEY not configured' }, 500);
  }

  try {
    const { urls } = await c.req.json();
    
    if (!urls || !Array.isArray(urls) || urls.length === 0) {
      return c.json({ error: 'URLs array is required' }, 400);
    }
    
    const firecrawl = new Firecrawl({ apiKey });
    const storage = new JSONStorage(c.env.R2_BUCKET);
    
    const overallResults = {
      sitesScraped: 0,
      totalScraped: 0,
      totalCreated: 0,
      totalExisting: 0,
      errors: [] as string[]
    };
    
    // Scrape each URL
    for (const url of urls) {
      try {
        const result = await firecrawl.scrape(url, {
          formats: ['markdown', 'html'],
          onlyMainContent: true,
          waitFor: 3000,
          timeout: 30000,
        });
        
        const potentialLeads = await extractLeadsFromContent(
          result.markdown + ' ' + (result.html || '')
        );
        
        overallResults.sitesScraped++;
        overallResults.totalScraped += potentialLeads.length;
        
        // Create leads
        for (const leadData of potentialLeads) {
          try {
            const existing = await storage.query("leads", (r: any) => 
              r.email.toLowerCase() === leadData.email.toLowerCase()
            );
            
            if (existing.length > 0) {
              overallResults.totalExisting++;
              continue;
            }
            
            await storage.create("leads", {
              first_name: null,
              last_name: null,
              email: leadData.email,
              phone: leadData.phone,
              source: 'job_board',
              source_url: url,
              status: 'new',
              tags: ['scraped', 'job_board', 'unverified'],
              notes: `Scraped from job board ${url}`,
              scraped_data: leadData.scrapedData,
              last_contacted_at: null,
              drip_campaign_status: 'not_started',
              drip_campaign_step: 0,
              unsubscribed: false
            });
            
            overallResults.totalCreated++;
          } catch (error: any) {
            overallResults.errors.push(`${leadData.email}: ${error.message}`);
          }
        }
        
        // Wait between requests to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 2000));
      } catch (error: any) {
        overallResults.errors.push(`${url}: ${error.message}`);
      }
    }
    
    return c.json({
      success: true,
      results: overallResults,
      message: `Job board scraping complete: ${overallResults.totalCreated} new leads from ${overallResults.sitesScraped} sites`
    });
  } catch (error: any) {
    console.error('Job board scraping error:', error);
    return c.json({ 
      success: false, 
      error: error.message || 'Failed to scrape job boards' 
    }, 500);
  }
});

export default app;
