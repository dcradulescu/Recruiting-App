import { Hono } from 'hono';
import Firecrawl from '@mendable/firecrawl-js';

const app = new Hono<{ Bindings: Env }>();

app.post('/scrape-jotform', async (c) => {
  try {
    const firecrawl = new Firecrawl({ apiKey: c.env.FIRECRAWL_API_KEY });
    
    const result = await firecrawl.scrape('https://form.jotform.com/250404723294049', {
      formats: ['markdown', 'html'],
      onlyMainContent: false,
      waitFor: 5000,
      timeout: 90000,
      actions: [
        { type: 'wait', milliseconds: 5000 },
        { type: 'scroll', direction: 'down' },
        { type: 'wait', milliseconds: 2000 },
      ],
    });
    
    return c.json({
      success: true,
      markdown: result.markdown,
      metadata: result.metadata,
    });
  } catch (error: any) {
    return c.json({
      success: false,
      error: error.message,
    }, 500);
  }
});

export default app;
