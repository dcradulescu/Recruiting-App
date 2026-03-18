import { Hono } from 'hono';
import Firecrawl from '@mendable/firecrawl-js';

const app = new Hono<{ Bindings: Env }>();

app.post('/scrape-website', async (c) => {
  const apiKey = c.env.FIRECRAWL_API_KEY;
  
  if (!apiKey) {
    return c.json({ error: 'FIRECRAWL_API_KEY not configured' }, 500);
  }

  try {
    const firecrawl = new Firecrawl({ apiKey });
    
    // Scrape both the website and the JotForm application
    const [websiteResult, jotformResult] = await Promise.all([
      firecrawl.scrape('https://www.scvisitingangels.com/apply.html', {
        formats: ['markdown'],
        onlyMainContent: true,
        timeout: 30000,
      }),
      firecrawl.scrape('https://form.jotform.com/250404723294049', {
        formats: ['markdown', 'html'],
        onlyMainContent: true,
        waitFor: 3000,
        timeout: 30000,
      })
    ]);

    return c.json({
      success: true,
      website: {
        markdown: websiteResult.markdown,
        metadata: websiteResult.metadata,
      },
      jotform: {
        markdown: jotformResult.markdown,
        html: jotformResult.html,
        metadata: jotformResult.metadata,
      }
    });
  } catch (error: any) {
    console.error('Firecrawl error:', error);
    return c.json({ 
      success: false, 
      error: error.message || 'Failed to scrape website' 
    }, 500);
  }
});

export default app;
