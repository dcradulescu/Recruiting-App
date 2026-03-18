import { Hono } from 'hono';

const app = new Hono<{ Bindings: Env }>();

// Export candidates
app.get('/candidates', async (c) => {
  try {
    const { from_date, to_date, status } = c.req.query();
    
    let sql = `SELECT * FROM candidates WHERE 1=1`;
    const params: any[] = [];
    
    if (from_date) {
      sql += ` AND created_at >= ?`;
      params.push(from_date);
    }
    
    if (to_date) {
      sql += ` AND created_at <= ?`;
      params.push(to_date + 'T23:59:59');
    }
    
    if (status) {
      sql += ` AND ats_status = ?`;
      params.push(status);
    }
    
    sql += ` ORDER BY created_at DESC`;
    
    const result = await c.env.DB.prepare(sql).bind(...params).all();
    
    return c.json({ data: result.results, count: result.results.length });
  } catch (error) {
    console.error('Error exporting candidates:', error);
    return c.json({ error: 'Failed to export candidates' }, 500);
  }
});

// Export applications
app.get('/applications', async (c) => {
  try {
    const { from_date, to_date, status } = c.req.query();
    
    let sql = `SELECT * FROM employment_applications WHERE 1=1`;
    const params: any[] = [];
    
    if (from_date) {
      sql += ` AND created_at >= ?`;
      params.push(from_date);
    }
    
    if (to_date) {
      sql += ` AND created_at <= ?`;
      params.push(to_date + 'T23:59:59');
    }
    
    if (status) {
      sql += ` AND status = ?`;
      params.push(status);
    }
    
    sql += ` ORDER BY created_at DESC`;
    
    const result = await c.env.DB.prepare(sql).bind(...params).all();
    
    return c.json({ data: result.results, count: result.results.length });
  } catch (error) {
    console.error('Error exporting applications:', error);
    return c.json({ error: 'Failed to export applications' }, 500);
  }
});

// Export caregivers
app.get('/caregivers', async (c) => {
  try {
    const { from_date, to_date, status } = c.req.query();
    
    let sql = `SELECT * FROM caregivers WHERE 1=1`;
    const params: any[] = [];
    
    if (from_date) {
      sql += ` AND created_at >= ?`;
      params.push(from_date);
    }
    
    if (to_date) {
      sql += ` AND created_at <= ?`;
      params.push(to_date + 'T23:59:59');
    }
    
    if (status) {
      sql += ` AND status = ?`;
      params.push(status);
    }
    
    sql += ` ORDER BY created_at DESC`;
    
    const result = await c.env.DB.prepare(sql).bind(...params).all();
    
    return c.json({ data: result.results, count: result.results.length });
  } catch (error) {
    console.error('Error exporting caregivers:', error);
    return c.json({ error: 'Failed to export caregivers' }, 500);
  }
});

// Export clients
app.get('/clients', async (c) => {
  try {
    const { from_date, to_date, status } = c.req.query();
    
    let sql = `SELECT * FROM clients WHERE 1=1`;
    const params: any[] = [];
    
    if (from_date) {
      sql += ` AND created_at >= ?`;
      params.push(from_date);
    }
    
    if (to_date) {
      sql += ` AND created_at <= ?`;
      params.push(to_date + 'T23:59:59');
    }
    
    if (status) {
      sql += ` AND status = ?`;
      params.push(status);
    }
    
    sql += ` ORDER BY created_at DESC`;
    
    const result = await c.env.DB.prepare(sql).bind(...params).all();
    
    return c.json({ data: result.results, count: result.results.length });
  } catch (error) {
    console.error('Error exporting clients:', error);
    return c.json({ error: 'Failed to export clients' }, 500);
  }
});

// Export interviews
app.get('/interviews', async (c) => {
  try {
    const { from_date, to_date, status } = c.req.query();
    
    let sql = `SELECT * FROM interviews WHERE 1=1`;
    const params: any[] = [];
    
    if (from_date) {
      sql += ` AND created_at >= ?`;
      params.push(from_date);
    }
    
    if (to_date) {
      sql += ` AND created_at <= ?`;
      params.push(to_date + 'T23:59:59');
    }
    
    if (status) {
      sql += ` AND status = ?`;
      params.push(status);
    }
    
    sql += ` ORDER BY created_at DESC`;
    
    const result = await c.env.DB.prepare(sql).bind(...params).all();
    
    return c.json({ data: result.results, count: result.results.length });
  } catch (error) {
    console.error('Error exporting interviews:', error);
    return c.json({ error: 'Failed to export interviews' }, 500);
  }
});

export default app;
