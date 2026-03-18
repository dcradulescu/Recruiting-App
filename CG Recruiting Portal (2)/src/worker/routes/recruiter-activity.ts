import { Hono } from 'hono';

const app = new Hono<{ Bindings: Env }>();

// Get all recruiter activity with optional filters
app.get('/', async (c) => {
  try {
    const { recruiter_id, action_type, entity_type, from_date, to_date, limit = '100', offset = '0' } = c.req.query();
    
    let sql = `SELECT * FROM recruiter_activity_log WHERE 1=1`;
    const params: any[] = [];
    
    if (recruiter_id) {
      sql += ` AND recruiter_id = ?`;
      params.push(recruiter_id);
    }
    
    if (action_type) {
      sql += ` AND action_type LIKE ?`;
      params.push(`%${action_type}%`);
    }
    
    if (entity_type) {
      sql += ` AND entity_type = ?`;
      params.push(entity_type);
    }
    
    if (from_date) {
      sql += ` AND created_at >= ?`;
      params.push(from_date);
    }
    
    if (to_date) {
      sql += ` AND created_at <= ?`;
      params.push(to_date + 'T23:59:59');
    }
    
    sql += ` ORDER BY created_at DESC LIMIT ? OFFSET ?`;
    params.push(parseInt(limit), parseInt(offset));
    
    const result = await c.env.DB.prepare(sql).bind(...params).all();
    
    // Get total count for pagination
    let countSql = `SELECT COUNT(*) as total FROM recruiter_activity_log WHERE 1=1`;
    const countParams: any[] = [];
    
    if (recruiter_id) {
      countSql += ` AND recruiter_id = ?`;
      countParams.push(recruiter_id);
    }
    if (action_type) {
      countSql += ` AND action_type LIKE ?`;
      countParams.push(`%${action_type}%`);
    }
    if (entity_type) {
      countSql += ` AND entity_type = ?`;
      countParams.push(entity_type);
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
      activities: result.results,
      total: countResult?.total || 0,
      limit: parseInt(limit),
      offset: parseInt(offset)
    });
  } catch (error) {
    console.error('Error fetching recruiter activity:', error);
    return c.json({ error: 'Failed to fetch recruiter activity' }, 500);
  }
});

// Log a new recruiter activity
app.post('/', async (c) => {
  try {
    const body = await c.req.json();
    const { recruiter_id, recruiter_name, action_type, entity_type, entity_id, description, metadata } = body;
    
    const result = await c.env.DB.prepare(`
      INSERT INTO recruiter_activity_log (recruiter_id, recruiter_name, action_type, entity_type, entity_id, description, metadata)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).bind(
      recruiter_id,
      recruiter_name || null,
      action_type,
      entity_type || null,
      entity_id || null,
      description || null,
      metadata ? JSON.stringify(metadata) : null
    ).run();
    
    return c.json({ success: true, id: result.meta.last_row_id });
  } catch (error) {
    console.error('Error logging recruiter activity:', error);
    return c.json({ error: 'Failed to log activity' }, 500);
  }
});

// Get activity statistics
app.get('/stats', async (c) => {
  try {
    const stats = await c.env.DB.prepare(`
      SELECT 
        COUNT(*) as total_activities,
        COUNT(DISTINCT recruiter_id) as unique_recruiters,
        COUNT(DISTINCT action_type) as unique_actions,
        COUNT(CASE WHEN created_at >= datetime('now', '-24 hours') THEN 1 END) as last_24h,
        COUNT(CASE WHEN created_at >= datetime('now', '-7 days') THEN 1 END) as last_7d
      FROM recruiter_activity_log
    `).first();
    
    const topRecruiters = await c.env.DB.prepare(`
      SELECT recruiter_id, recruiter_name, COUNT(*) as activity_count
      FROM recruiter_activity_log
      WHERE created_at >= datetime('now', '-7 days')
      GROUP BY recruiter_id
      ORDER BY activity_count DESC
      LIMIT 5
    `).all();
    
    return c.json({
      stats,
      topRecruiters: topRecruiters.results
    });
  } catch (error) {
    console.error('Error fetching activity stats:', error);
    return c.json({ error: 'Failed to fetch stats' }, 500);
  }
});

export default app;
