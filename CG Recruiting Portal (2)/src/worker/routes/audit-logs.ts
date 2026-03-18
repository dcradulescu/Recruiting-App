import { Hono } from 'hono';

const app = new Hono<{ Bindings: Env }>();

// Get all audit logs with optional filters
app.get('/', async (c) => {
  try {
    const { user_id, action, from_date, to_date, limit = '100', offset = '0' } = c.req.query();
    
    let sql = `
      SELECT 
        al.*,
        u.email as user_email
      FROM audit_logs al
      LEFT JOIN users u ON al.user_id = u.id
      WHERE 1=1
    `;
    const params: any[] = [];
    
    if (user_id) {
      sql += ` AND al.user_id = ?`;
      params.push(user_id);
    }
    
    if (action) {
      sql += ` AND al.action LIKE ?`;
      params.push(`%${action}%`);
    }
    
    if (from_date) {
      sql += ` AND al.created_at >= ?`;
      params.push(from_date);
    }
    
    if (to_date) {
      sql += ` AND al.created_at <= ?`;
      params.push(to_date + 'T23:59:59');
    }
    
    sql += ` ORDER BY al.created_at DESC LIMIT ? OFFSET ?`;
    params.push(parseInt(limit), parseInt(offset));
    
    const result = await c.env.DB.prepare(sql).bind(...params).all();
    
    // Get total count for pagination
    let countSql = `SELECT COUNT(*) as total FROM audit_logs WHERE 1=1`;
    const countParams: any[] = [];
    
    if (user_id) {
      countSql += ` AND user_id = ?`;
      countParams.push(user_id);
    }
    if (action) {
      countSql += ` AND action LIKE ?`;
      countParams.push(`%${action}%`);
    }
    if (from_date) {
      countSql += ` AND created_at >= ?`;
      countParams.push(from_date);
    }
    if (to_date) {
      countSql += ` AND created_at <= ?`;
      countParams.push(to_date + 'T23:59:59');
    }
    
    const countResult = await c.env.DB.prepare(countSql).bind(...countParams).first();
    
    return c.json({
      logs: result.results,
      total: countResult?.total || 0,
      limit: parseInt(limit),
      offset: parseInt(offset)
    });
  } catch (error) {
    console.error('Error fetching audit logs:', error);
    return c.json({ error: 'Failed to fetch audit logs' }, 500);
  }
});

// Create a new audit log entry
app.post('/', async (c) => {
  try {
    const body = await c.req.json();
    const { user_id, applicant_id, action, details, ip_address } = body;
    
    const result = await c.env.DB.prepare(`
      INSERT INTO audit_logs (user_id, applicant_id, action, details, ip_address)
      VALUES (?, ?, ?, ?, ?)
    `).bind(user_id || null, applicant_id || null, action, details || null, ip_address || null).run();
    
    return c.json({ success: true, id: result.meta.last_row_id });
  } catch (error) {
    console.error('Error creating audit log:', error);
    return c.json({ error: 'Failed to create audit log' }, 500);
  }
});

// Get audit log statistics
app.get('/stats', async (c) => {
  try {
    const stats = await c.env.DB.prepare(`
      SELECT 
        COUNT(*) as total_logs,
        COUNT(DISTINCT user_id) as unique_users,
        COUNT(DISTINCT action) as unique_actions,
        COUNT(CASE WHEN created_at >= datetime('now', '-24 hours') THEN 1 END) as last_24h,
        COUNT(CASE WHEN created_at >= datetime('now', '-7 days') THEN 1 END) as last_7d
      FROM audit_logs
    `).first();
    
    const recentActions = await c.env.DB.prepare(`
      SELECT action, COUNT(*) as count
      FROM audit_logs
      WHERE created_at >= datetime('now', '-7 days')
      GROUP BY action
      ORDER BY count DESC
      LIMIT 10
    `).all();
    
    return c.json({
      stats,
      recentActions: recentActions.results
    });
  } catch (error) {
    console.error('Error fetching audit log stats:', error);
    return c.json({ error: 'Failed to fetch stats' }, 500);
  }
});

export default app;
