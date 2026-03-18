import { Hono } from 'hono';

const app = new Hono<{ Bindings: Env }>();

// Get application PDF
app.get('/applications/:id/pdf', async (c) => {
  try {
    const applicationId = parseInt(c.req.param('id'));
    
    if (isNaN(applicationId)) {
      return c.json({ error: 'Invalid application ID' }, 400);
    }

    // Get application from database
    const result = await c.env.DB.prepare(
      'SELECT pdf_url FROM applications WHERE id = ?'
    ).bind(applicationId).first();

    if (!result) {
      return c.json({ error: 'Application not found' }, 404);
    }

    if (!result.pdf_url) {
      return c.json({ error: 'PDF not available for this application' }, 404);
    }

    // Redirect to the PDF URL
    return c.redirect(result.pdf_url as string);
  } catch (error) {
    console.error('Error fetching application PDF:', error);
    return c.json({ error: 'Failed to fetch PDF' }, 500);
  }
});

// Get application details
app.get('/applications/:id', async (c) => {
  try {
    const applicationId = parseInt(c.req.param('id'));
    
    if (isNaN(applicationId)) {
      return c.json({ error: 'Invalid application ID' }, 400);
    }

    // Get application from database
    const result = await c.env.DB.prepare(
      'SELECT * FROM applications WHERE id = ?'
    ).bind(applicationId).first();

    if (!result) {
      return c.json({ error: 'Application not found' }, 404);
    }

    return c.json(result);
  } catch (error) {
    console.error('Error fetching application:', error);
    return c.json({ error: 'Failed to fetch application' }, 500);
  }
});

export default app;
