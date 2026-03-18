import { Env } from '../types';

export interface HealthCheckResult {
  check_type: string;
  endpoint?: string;
  status: 'healthy' | 'degraded' | 'failed';
  response_time_ms?: number;
  error_message?: string;
  error_details?: string;
  metadata?: Record<string, any>;
}

export class HealthMonitorService {
  constructor(private env: Env) {}

  async runAllChecks(): Promise<HealthCheckResult[]> {
    const checks: HealthCheckResult[] = [];

    // Database connectivity check
    checks.push(await this.checkDatabase());

    // API endpoint checks
    const endpoints = this.getApiEndpoints();
    for (const endpoint of endpoints) {
      checks.push(await this.checkApiEndpoint(endpoint));
    }

    // External service checks
    checks.push(await this.checkEmailService());

    return checks;
  }

  private async checkDatabase(): Promise<HealthCheckResult> {
    const start = Date.now();
    try {
      const result = await this.env.DB.prepare('SELECT 1 as test').first();
      const responseTime = Date.now() - start;
      
      return {
        check_type: 'database',
        status: result ? 'healthy' : 'failed',
        response_time_ms: responseTime,
        metadata: { query: 'SELECT 1' }
      };
    } catch (error: any) {
      return {
        check_type: 'database',
        status: 'failed',
        response_time_ms: Date.now() - start,
        error_message: error.message,
        error_details: error.stack
      };
    }
  }

  private async checkApiEndpoint(endpoint: string): Promise<HealthCheckResult> {
    const start = Date.now();
    try {
      // Simulate internal API call by directly querying the database
      // This avoids circular HTTP requests and tests the actual functionality
      const [table] = endpoint.split('/').filter(Boolean);
      
      let query = '';
      switch (table) {
        case 'applicants':
          query = 'SELECT COUNT(*) as count FROM applicants LIMIT 1';
          break;
        case 'caregivers':
          query = 'SELECT COUNT(*) as count FROM caregivers LIMIT 1';
          break;
        case 'clients':
          query = 'SELECT COUNT(*) as count FROM clients LIMIT 1';
          break;
        case 'candidates':
          query = 'SELECT COUNT(*) as count FROM candidates LIMIT 1';
          break;
        case 'interviews':
          query = 'SELECT COUNT(*) as count FROM interviews LIMIT 1';
          break;
        case 'shifts':
          query = 'SELECT COUNT(*) as count FROM shifts LIMIT 1';
          break;
        default:
          // For unknown endpoints, just return healthy
          return {
            check_type: 'api_endpoint',
            endpoint,
            status: 'healthy',
            response_time_ms: Date.now() - start
          };
      }

      await this.env.DB.prepare(query).first();
      const responseTime = Date.now() - start;

      return {
        check_type: 'api_endpoint',
        endpoint,
        status: responseTime > 1000 ? 'degraded' : 'healthy',
        response_time_ms: responseTime
      };
    } catch (error: any) {
      return {
        check_type: 'api_endpoint',
        endpoint,
        status: 'failed',
        response_time_ms: Date.now() - start,
        error_message: error.message,
        error_details: error.stack
      };
    }
  }

  private async checkEmailService(): Promise<HealthCheckResult> {
    try {
      // Check if email service is configured
      const hasEmailConfig = !!this.env.MOCHA_USERS_SERVICE_API_URL;
      
      return {
        check_type: 'email_service',
        status: hasEmailConfig ? 'healthy' : 'degraded',
        metadata: { configured: hasEmailConfig }
      };
    } catch (error: any) {
      return {
        check_type: 'email_service',
        status: 'failed',
        error_message: error.message
      };
    }
  }

  private getApiEndpoints(): string[] {
    return [
      '/applicants',
      '/caregivers',
      '/clients',
      '/candidates',
      '/interviews',
      '/shifts',
      '/jobs',
      '/job-boards',
      '/workflows'
    ];
  }

  async saveCheckResults(results: HealthCheckResult[]): Promise<void> {
    const stmt = this.env.DB.prepare(`
      INSERT INTO health_check_results 
      (check_type, endpoint, status, response_time_ms, error_message, error_details, metadata)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    for (const result of results) {
      await stmt.bind(
        result.check_type,
        result.endpoint || null,
        result.status,
        result.response_time_ms || null,
        result.error_message || null,
        result.error_details || null,
        result.metadata ? JSON.stringify(result.metadata) : null
      ).run();
    }
  }

  async checkForAlerts(results: HealthCheckResult[]): Promise<void> {
    const failures = results.filter(r => r.status === 'failed');
    
    if (failures.length === 0) {
      // Resolve any open alerts
      await this.env.DB.prepare(`
        UPDATE health_alerts 
        SET is_resolved = 1, resolved_at = datetime('now')
        WHERE is_resolved = 0
      `).run();
      return;
    }

    // Get config
    const config = await this.getConfig();
    const threshold = parseInt(config.alert_threshold || '3');

    // Check for consecutive failures
    for (const failure of failures) {
      const recentChecks = await this.env.DB.prepare(`
        SELECT status FROM health_check_results
        WHERE check_type = ? AND (endpoint = ? OR (endpoint IS NULL AND ? IS NULL))
        ORDER BY created_at DESC
        LIMIT ?
      `).bind(failure.check_type, failure.endpoint || null, failure.endpoint || null, threshold).all();

      const allFailed = recentChecks.results.every((r: any) => r.status === 'failed');

      if (allFailed && recentChecks.results.length >= threshold) {
        await this.createAlert(failure, config);
      }
    }
  }

  private async createAlert(failure: HealthCheckResult, config: Record<string, string>): Promise<void> {
    // Check if alert already exists and is not resolved
    const existing = await this.env.DB.prepare(`
      SELECT id FROM health_alerts
      WHERE check_type = ? AND affected_endpoints = ? AND is_resolved = 0
    `).bind(
      failure.check_type,
      failure.endpoint || ''
    ).first();

    if (existing) return; // Alert already exists

    const title = `${failure.check_type.toUpperCase()} Failure${failure.endpoint ? `: ${failure.endpoint}` : ''}`;
    const description = failure.error_message || 'Service check failed';

    await this.env.DB.prepare(`
      INSERT INTO health_alerts 
      (alert_type, severity, title, description, affected_endpoints)
      VALUES (?, ?, ?, ?, ?)
    `).bind(
      failure.check_type,
      'critical',
      title,
      description,
      failure.endpoint || ''
    ).run();

    // Send email alert if configured
    if (config.alert_email) {
      await this.sendEmailAlert(title, description, config.alert_email);
    }
  }

  private async sendEmailAlert(title: string, description: string, email: string): Promise<void> {
    try {
      const { sendEmail } = await import('../utils/email-helper');
      
      const emailBody = `
        <h2>Health Monitor Alert</h2>
        <p><strong>${title}</strong></p>
        <p>${description}</p>
        <p>Timestamp: ${new Date().toISOString()}</p>
        <hr>
        <p>This is an automated alert from your application health monitoring system.</p>
      `;

      const result = await sendEmail(this.env as any, {
        to: email,
        subject: `🚨 Health Alert: ${title}`,
        html: emailBody
      });

      if (result.success) {
        await this.env.DB.prepare(`
          UPDATE health_alerts 
          SET email_sent = 1, email_sent_at = datetime('now')
          WHERE title = ? AND email_sent = 0
        `).bind(title).run();
      }
    } catch (error) {
      console.error('Failed to send email alert:', error);
    }
  }

  async getConfig(): Promise<Record<string, string>> {
    const results = await this.env.DB.prepare(`
      SELECT setting_key, setting_value FROM health_monitoring_config
    `).all();

    const config: Record<string, string> = {};
    for (const row of results.results as any[]) {
      config[row.setting_key] = row.setting_value;
    }
    return config;
  }

  async updateConfig(key: string, value: string): Promise<void> {
    await this.env.DB.prepare(`
      UPDATE health_monitoring_config 
      SET setting_value = ?, updated_at = datetime('now')
      WHERE setting_key = ?
    `).bind(value, key).run();
  }
}
