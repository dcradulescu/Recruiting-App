import { Hono } from "hono";
import FirecrawlApp from '@mendable/firecrawl-js';

const app = new Hono<{ Bindings: Env }>();

const MYCNAJOBS_SEARCH_URL = 'https://www.mycnajobs.com/search-results-resumes/?sorting=%3FsearchId%3D%26action%3Dsearch%26sorting_field%3Dactivation_date%26sorting_order%3DDESC&Location_ZipCode%5Bgeo%5D%5Blocation%5D=29607&Location_ZipCode%5Bgeo%5D%5Bradius%5D=30&EmploymentType%5Bmulti_like%5D%5B%5D=826&EmploymentType%5Bmulti_like%5D%5B%5D=827&shiftpreference%5Bmulti_like%5D%5B%5D=867&shiftpreference%5Bmulti_like%5D%5B%5D=868&daypreference%5Bmulti_like%5D%5B%5D=869&daypreference%5Bmulti_like%5D%5B%5D=870&experienceyears%5Bmulti_like%5D%5B%5D=680&experienceyears%5Bmulti_like%5D%5B%5D=680&experienceyears%5Bmulti_like%5D%5B%5D=681&experienceyears%5Bmulti_like%5D%5B%5D=682&experienceyears%5Bmulti_like%5D%5B%5D=683&gender%5Bmulti_like%5D%5B%5D=&FirstName%5Bequal%5D=&LastName%5Bequal%5D=';

app.get("/test-scraper", async (c) => {
  try {
    const apiKey = c.env.FIRECRAWL_API_KEY;
    if (!apiKey) {
      return c.json({ error: 'FIRECRAWL_API_KEY not configured' }, 500);
    }

    const firecrawl = new FirecrawlApp({ apiKey });

    console.log('Testing scrape of:', MYCNAJOBS_SEARCH_URL);

    const scrapeResult = await firecrawl.scrape(MYCNAJOBS_SEARCH_URL, {
      formats: ['markdown', 'html'],
      onlyMainContent: true,
      waitFor: 3000
    });

    if (!scrapeResult || !scrapeResult.markdown) {
      return c.json({ error: 'Scrape failed or returned no content' }, 500);
    }

    const markdown = scrapeResult.markdown || '';
    const html = scrapeResult.html || '';

    // Parse candidates from the content
    const candidates = parseCandidatesFromContent(markdown, html);
    
    // Return raw data and parsed candidates for inspection
    return c.json({
      success: true,
      url: MYCNAJOBS_SEARCH_URL,
      total_candidates_found: candidates.length,
      first_candidate: candidates[0] || null,
      all_candidates: candidates,
      markdown_sample: markdown.substring(2000, 6000),
      full_markdown_length: markdown.length,
      full_html_length: html.length
    });

  } catch (error: any) {
    console.error('Test scraper error:', error);
    return c.json({ 
      error: error.message,
      stack: error.stack 
    }, 500);
  }
});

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

function parseCandidatesFromContent(markdown: string, _html: string): CandidateData[] {
  const candidates: CandidateData[] = [];
  
  // MyCNAJobs format in markdown:
  // ### [Caregiver #21307082](https://www.mycnajobs.com/display-resume/21307082/easley-29640.html)
  // _checked-in within 72 hours_
  // Seeking shifts near **Easley, SC**. Willing to travel 25 miles.
  // 5 Years Experience
  
  const lines = markdown.split('\n');
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    
    // Look for candidate heading: ### [Caregiver \#ID](URL) or ### [Caregiver #ID](URL)
    const headingMatch = line.match(/###\s*\[Caregiver \\?#(\d+)\]\((https:\/\/[^\)]+)\)/);
    
    if (headingMatch) {
      const caregiverId = headingMatch[1];
      const profileUrl = headingMatch[2];
      
      let location = null;
      let yearsExperience = null;
      let availability = null;
      
      // Look ahead in next few lines for location and experience
      for (let j = i + 1; j < Math.min(i + 10, lines.length); j++) {
        const nextLine = lines[j].trim();
        
        // Check for checked-in status
        if (nextLine.includes('checked-in within')) {
          availability = nextLine.replace(/_/g, '').trim();
        }
        
        // Extract location: "Seeking shifts near **Easley, SC**"
        const locationMatch = nextLine.match(/Seeking shifts near \*\*([^*]+)\*\*/);
        if (locationMatch) {
          location = locationMatch[1].trim();
        }
        
        // Extract years: "5 Years Experience"
        const expMatch = nextLine.match(/(\d+)\s*Years?\s*Experience/i);
        if (expMatch) {
          yearsExperience = parseInt(expMatch[1]);
        }
        
        // Stop when we hit the next candidate or too far
        if (nextLine.startsWith('###')) {
          break;
        }
      }
      
      candidates.push({
        first_name: 'Caregiver',
        last_name: `#${caregiverId}`,
        email: null,
        phone: null,
        location: location,
        certifications: null,
        years_experience: yearsExperience,
        shift_preferences: null,
        availability: availability,
        profile_url: profileUrl
      });
    }
  }
  
  return candidates;
}

export default app;
