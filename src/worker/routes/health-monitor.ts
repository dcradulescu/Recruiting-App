import { Hono } from 'hono';
import { Env } from '../types';
import { HealthMonitorService } from '../services/health-monitor';

const app = new Hono<{ Bindings: Env }>();

// Run health checks manually
app.post('/check', async (c) => {
  const monitor = new HealthMonitorService(c.env);
  
  try {
    const results = await monitor.runAllChecks();
    await monitor.saveCheckResults(results);
    await monitor.checkForAlerts(results);

    const summary = {
      timestamp: new Date().toISOString(),
      total_checks: results.length,
      healthy: results.filter(r => r.status === 'healthy').length,
      degraded: results.filter(r => r.status === 'degraded').length,
      failed: results.filter(r => r.status === 'failed').length,
      results
    };

    return c.json(summary);
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
});

// Get recent health check results
app.get('/results', async (c) => {
  const limit = parseInt(c.req.query('limit') || '100');
  const checkType = c.req.query('check_type');

  let query = `
    SELECT * FROM health_check_results
    WHERE 1=1
  `;
  const params: any[] = [];

  if (checkType) {
    query += ` AND check_type = ?`;
    params.push(checkType);
  }

  query += ` ORDER BY created_at DESC LIMIT ?`;
  params.push(limit);

  const results = await c.env.DB.prepare(query).bind(...params).all();
  
  return c.json({
    results: results.results.map((r: any) => ({
      ...r,
      metadata: r.metadata ? JSON.parse(r.metadata) : null
    }))
  });
});

// Get health summary/stats
app.get('/summary', async (c) => {
  // Get latest check results for each type/endpoint
  const latestResults = await c.env.DB.prepare(`
    SELECT 
      check_type,
      endpoint,
      status,
      response_time_ms,
      created_at,
      error_message
    FROM health_check_results
    WHERE id IN (
      SELECT MAX(id)
      FROM health_check_results
      GROUP BY check_type, COALESCE(endpoint, '')
    )
    ORDER BY check_type, endpoint
  `).all();

  // Get active alerts
  const activeAlerts = await c.env.DB.prepare(`
    SELECT * FROM health_alerts
    WHERE is_resolved = 0
    ORDER BY created_at DESC
  `).all();

  // Calculate uptime percentage (last 24 hours)
  const uptimeResults = await c.env.DB.prepare(`
    SELECT 
      check_type,
      COUNT(*) as total_checks,
      SUM(CASE WHEN status = 'healthy' THEN 1 ELSE 0 END) as healthy_checks
    FROM health_check_results
    WHERE created_at >= datetime('now', '-24 hours')
    GROUP BY check_type
  `).all();

  const uptime = uptimeResults.results.map((r: any) => ({
    check_type: r.check_type,
    uptime_percentage: ((r.healthy_checks / r.total_checks) * 100).toFixed(2)
  }));

  return c.json({
    latest_results: latestResults.results,
    active_alerts: activeAlerts.results,
    uptime_24h: uptime,
    overall_status: activeAlerts.results.length > 0 ? 'unhealthy' : 'healthy'
  });
});

// Get alerts
app.get('/alerts', async (c) => {
  const includeResolved = c.req.query('include_resolved') === 'true';
  
  let query = `
    SELECT * FROM health_alerts
    WHERE 1=1
  `;

  if (!includeResolved) {
    query += ` AND is_resolved = 0`;
  }

  query += ` ORDER BY created_at DESC LIMIT 100`;

  const results = await c.env.DB.prepare(query).all();
  return c.json({ alerts: results.results });
});

// Resolve an alert
app.post('/alerts/:id/resolve', async (c) => {
  const id = c.req.param('id');

  await c.env.DB.prepare(`
    UPDATE health_alerts
    SET is_resolved = 1, resolved_at = datetime('now')
    WHERE id = ?
  `).bind(id).run();

  return c.json({ success: true });
});

// Get monitoring configuration
app.get('/config', async (c) => {
  const monitor = new HealthMonitorService(c.env);
  const config = await monitor.getConfig();
  return c.json({ config });
});

// Update monitoring configuration
app.post('/config', async (c) => {
  const body = await c.req.json();
  const monitor = new HealthMonitorService(c.env);

  for (const [key, value] of Object.entries(body)) {
    await monitor.updateConfig(key, value as string);
  }

  return c.json({ success: true });
});

// Get historical trends
app.get('/trends', async (c) => {
  const hours = parseInt(c.req.query('hours') || '24');
  
  const results = await c.env.DB.prepare(`
    SELECT 
      strftime('%Y-%m-%d %H:00:00', created_at) as hour,
      check_type,
      COUNT(*) as total_checks,
      SUM(CASE WHEN status = 'healthy' THEN 1 ELSE 0 END) as healthy_checks,
      AVG(response_time_ms) as avg_response_time
    FROM health_check_results
    WHERE created_at >= datetime('now', '-' || ? || ' hours')
    GROUP BY hour, check_type
    ORDER BY hour, check_type
  `).bind(hours).all();

  return c.json({ trends: results.results });
});

export default app;
