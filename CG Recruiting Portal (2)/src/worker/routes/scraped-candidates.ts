import { Hono } from 'hono';

type Env = {
  DB: D1Database;
};

const app = new Hono<{ Bindings: Env }>();

// GET /api/scraped-candidates - List all scraped candidates with optional filters
app.get('/', async (c) => {
  try {
    const db = c.env.DB;
    const { status, startDate, endDate, source } = c.req.query();
    
    let query = 'SELECT * FROM scraped_candidates WHERE 1=1';
    const params: any[] = [];
    
    if (status && status !== 'all') {
      query += ' AND status = ?';
      params.push(status);
    }
    
    if (startDate) {
      query += ' AND DATE(created_at) >= DATE(?)';
      params.push(startDate);
    }
    
    if (endDate) {
      query += ' AND DATE(created_at) <= DATE(?)';
      params.push(endDate);
    }
    
    if (source) {
      query += ' AND source = ?';
      params.push(source);
    }
    
    query += ' ORDER BY created_at DESC';
    
    const result = await db.prepare(query).bind(...params).all();
    
    return c.json({ candidates: result.results || [] });
  } catch (error) {
    console.error('Error fetching scraped candidates:', error);
    return c.json({ error: 'Failed to fetch candidates' }, 500);
  }
});

// GET /api/scraped-candidates/:id - Get a single candidate
app.get('/:id', async (c) => {
  try {
    const db = c.env.DB;
    const id = c.req.param('id');
    
    const result = await db
      .prepare('SELECT * FROM scraped_candidates WHERE id = ?')
      .bind(id)
      .first();
    
    if (!result) {
      return c.json({ error: 'Candidate not found' }, 404);
    }
    
    return c.json({ candidate: result });
  } catch (error) {
    console.error('Error fetching candidate:', error);
    return c.json({ error: 'Failed to fetch candidate' }, 500);
  }
});

// PUT /api/scraped-candidates/:id - Update a candidate
app.put('/:id', async (c) => {
  try {
    const db = c.env.DB;
    const id = c.req.param('id');
    const body = await c.req.json();
    
    const updates: string[] = [];
    const params: any[] = [];
    
    // Allow updating specific fields
    const allowedFields = ['status', 'notes', 'internal_notes', 'last_contacted_at', 'ats_status', 'next_action'];
    
    for (const field of allowedFields) {
      if (body[field] !== undefined) {
        updates.push(`${field} = ?`);
        params.push(body[field]);
      }
    }
    
    if (updates.length === 0) {
      return c.json({ error: 'No valid fields to update' }, 400);
    }
    
    updates.push('updated_at = CURRENT_TIMESTAMP');
    params.push(id);
    
    const query = `UPDATE scraped_candidates SET ${updates.join(', ')} WHERE id = ?`;
    
    await db.prepare(query).bind(...params).run();
    
    return c.json({ success: true });
  } catch (error) {
    console.error('Error updating candidate:', error);
    return c.json({ error: 'Failed to update candidate' }, 500);
  }
});

// GET /api/scraped-candidates/export/csv - Export candidates as CSV
app.get('/export/csv', async (c) => {
  try {
    const db = c.env.DB;
    const { status, startDate, endDate } = c.req.query();
    
    let query = 'SELECT * FROM scraped_candidates WHERE 1=1';
    const params: any[] = [];
    
    if (status && status !== 'all') {
      query += ' AND status = ?';
      params.push(status);
    }
    
    if (startDate) {
      query += ' AND DATE(created_at) >= DATE(?)';
      params.push(startDate);
    }
    
    if (endDate) {
      query += ' AND DATE(created_at) <= DATE(?)';
      params.push(endDate);
    }
    
    query += ' ORDER BY created_at DESC';
    
    const result = await db.prepare(query).bind(...params).all();
    const candidates = result.results || [];
    
    // Build CSV
    const headers = ['ID', 'First Name', 'Last Name', 'Email', 'Phone', 'City', 'State', 'Certifications', 'Experience', 'Status', 'Source', 'Created At'];
    const rows = candidates.map((c: any) => [
      c.id,
      c.first_name || '',
      c.last_name || '',
      c.email || '',
      c.phone || '',
      c.city || '',
      c.state || '',
      c.certifications || '',
      c.years_experience || c.experience_years || '',
      c.status || '',
      c.source || '',
      c.created_at || ''
    ]);
    
    const csv = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    ].join('\n');
    
    return new Response(csv, {
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': 'attachment; filename="candidates.csv"'
      }
    });
  } catch (error) {
    console.error('Error exporting candidates:', error);
    return c.json({ error: 'Failed to export candidates' }, 500);
  }
});

export default app;
