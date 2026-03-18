/**
 * Advanced workflow execution engine with conditional logic and branching
 */

interface WorkflowCondition {
  id: number;
  step_id: number;
  condition_type: string; // 'email_opened', 'email_clicked', 'tag_added', 'field_value', 'time_elapsed', 'custom'
  condition_operator: string; // 'equals', 'not_equals', 'contains', 'greater_than', 'less_than', 'exists', 'not_exists'
  condition_value: string | null;
  condition_config: string | null; // JSON config for complex conditions
}

interface WorkflowBranch {
  id: number;
  step_id: number;
  branch_name: string;
  branch_condition: string; // JSON condition expression
  next_step_id: number | null;
  is_default: boolean;
}

interface WorkflowStep {
  id: number;
  workflow_id: number;
  step_order: number;
  step_type: string;
  step_name: string;
  action_type: string;
  action_config: string | null;
  condition_config: string | null;
  delay_config: string | null;
  is_active: boolean;
  branch_type: string; // 'none', 'conditional', 'ab_test'
  parent_branch_id: number | null;
  error_handler_step_id: number | null;
}

export class WorkflowEngine {
  private db: D1Database;
  private env: Env;

  constructor(db: D1Database, env: Env) {
    this.db = db;
    this.env = env;
  }

  /**
   * Evaluate if a condition is met
   */
  async evaluateCondition(
    condition: WorkflowCondition,
    entityType: string,
    entityId: number,
    executionData: any
  ): Promise<boolean> {
    try {
      switch (condition.condition_type) {
        case 'email_opened':
          return await this.checkEmailOpened(entityId, executionData);
        
        case 'email_clicked':
          return await this.checkEmailClicked(entityId, executionData);
        
        case 'tag_added':
          return await this.checkTagExists(entityId, condition.condition_value);
        
        case 'tag_removed':
          return await this.checkTagNotExists(entityId, condition.condition_value);
        
        case 'field_value':
          return await this.checkFieldValue(
            entityType,
            entityId,
            condition.condition_operator,
            condition.condition_value,
            condition.condition_config
          );
        
        case 'time_elapsed':
          return this.checkTimeElapsed(executionData, condition.condition_value);
        
        case 'custom':
          return this.evaluateCustomCondition(condition.condition_config, executionData);
        
        default:
          console.warn(`Unknown condition type: ${condition.condition_type}`);
          return false;
      }
    } catch (error) {
      console.error('Error evaluating condition:', error);
      return false;
    }
  }

  /**
   * Check if an email was opened
   */
  private async checkEmailOpened(candidateId: number, executionData: any): Promise<boolean> {
    const lastEmailId = executionData?.lastEmailId;
    if (!lastEmailId) return false;

    const result = await this.db.prepare(`
      SELECT opened_at FROM campaign_recipients
      WHERE recipient_id = ? AND id = ? AND opened_at IS NOT NULL
    `).bind(candidateId, lastEmailId).first();

    return !!result;
  }

  /**
   * Check if an email link was clicked
   */
  private async checkEmailClicked(candidateId: number, executionData: any): Promise<boolean> {
    const lastEmailId = executionData?.lastEmailId;
    if (!lastEmailId) return false;

    const result = await this.db.prepare(`
      SELECT clicked_at FROM campaign_recipients
      WHERE recipient_id = ? AND id = ? AND clicked_at IS NOT NULL
    `).bind(candidateId, lastEmailId).first();

    return !!result;
  }

  /**
   * Check if a tag exists on the candidate
   */
  private async checkTagExists(candidateId: number, tagName: string | null): Promise<boolean> {
    if (!tagName) return false;

    const result = await this.db.prepare(`
      SELECT cta.id
      FROM candidate_tag_assignments cta
      JOIN candidate_tags ct ON ct.id = cta.tag_id
      WHERE cta.candidate_id = ? AND ct.name = ?
      LIMIT 1
    `).bind(candidateId, tagName).first();

    return !!result;
  }

  /**
   * Check if a tag does not exist on the candidate
   */
  private async checkTagNotExists(candidateId: number, tagName: string | null): Promise<boolean> {
    return !(await this.checkTagExists(candidateId, tagName));
  }

  /**
   * Check field value against a condition
   */
  private async checkFieldValue(
    entityType: string,
    entityId: number,
    operator: string,
    value: string | null,
    config: string | null
  ): Promise<boolean> {
    const configObj = config ? JSON.parse(config) : {};
    const fieldName = configObj.fieldName;
    
    if (!fieldName) return false;

    const tableName = this.getTableNameForEntity(entityType);
    const result = await this.db.prepare(`
      SELECT ${fieldName} as field_value FROM ${tableName} WHERE id = ?
    `).bind(entityId).first() as any;

    if (!result) return false;

    const fieldValue = result.field_value;

    switch (operator) {
      case 'equals':
        return fieldValue === value;
      case 'not_equals':
        return fieldValue !== value;
      case 'contains':
        return typeof fieldValue === 'string' && fieldValue.includes(value || '');
      case 'greater_than':
        return Number(fieldValue) > Number(value);
      case 'less_than':
        return Number(fieldValue) < Number(value);
      case 'exists':
        return fieldValue !== null && fieldValue !== undefined && fieldValue !== '';
      case 'not_exists':
        return fieldValue === null || fieldValue === undefined || fieldValue === '';
      default:
        return false;
    }
  }

  /**
   * Check if enough time has elapsed
   */
  private checkTimeElapsed(executionData: any, duration: string | null): boolean {
    if (!duration || !executionData?.stepStartedAt) return false;

    const startTime = new Date(executionData.stepStartedAt).getTime();
    const now = Date.now();
    const elapsed = now - startTime;

    const durationMs = this.parseDuration(duration);
    return elapsed >= durationMs;
  }

  /**
   * Parse duration string like "2h", "30m", "1d"
   */
  private parseDuration(duration: string): number {
    const match = duration.match(/^(\d+)([smhd])$/);
    if (!match) return 0;

    const value = parseInt(match[1]);
    const unit = match[2];

    switch (unit) {
      case 's': return value * 1000;
      case 'm': return value * 60 * 1000;
      case 'h': return value * 60 * 60 * 1000;
      case 'd': return value * 24 * 60 * 60 * 1000;
      default: return 0;
    }
  }

  /**
   * Evaluate custom JavaScript condition
   */
  private evaluateCustomCondition(config: string | null, executionData: any): boolean {
    if (!config) return false;

    try {
      const configObj = JSON.parse(config);
      const expression = configObj.expression;
      
      // Simple safe evaluation - could be enhanced with a proper sandbox
      const context = {
        data: executionData,
        candidate: executionData?.candidate || {},
        step: executionData?.currentStep || {}
      };

      // For safety, we'll only support simple property checks
      // More complex evaluation would require a proper sandbox
      return this.safeEvaluate(expression, context);
    } catch (error) {
      console.error('Error evaluating custom condition:', error);
      return false;
    }
  }

  /**
   * Safe evaluation of simple expressions
   */
  private safeEvaluate(expression: string, context: any): boolean {
    // Very basic safe evaluation - just property checks
    // Example: "data.score > 50"
    try {
      const parts = expression.split(/\s+/);
      if (parts.length !== 3) return false;

      const [left, operator, right] = parts;
      const leftValue = this.resolveValue(left, context);
      const rightValue = this.resolveValue(right, context);

      switch (operator) {
        case '>': return Number(leftValue) > Number(rightValue);
        case '<': return Number(leftValue) < Number(rightValue);
        case '>=': return Number(leftValue) >= Number(rightValue);
        case '<=': return Number(leftValue) <= Number(rightValue);
        case '==': return leftValue == rightValue;
        case '===': return leftValue === rightValue;
        case '!=': return leftValue != rightValue;
        case '!==': return leftValue !== rightValue;
        default: return false;
      }
    } catch {
      return false;
    }
  }

  /**
   * Resolve a value from context
   */
  private resolveValue(path: string, context: any): any {
    // Remove quotes if it's a string literal
    if (path.startsWith('"') || path.startsWith("'")) {
      return path.slice(1, -1);
    }

    // Check if it's a number
    if (!isNaN(Number(path))) {
      return Number(path);
    }

    // Resolve from context (e.g., "data.score")
    const parts = path.split('.');
    let value = context;
    for (const part of parts) {
      value = value?.[part];
      if (value === undefined) return null;
    }
    return value;
  }

  /**
   * Determine which branch to take based on conditions
   */
  async selectBranch(
    step: WorkflowStep,
    entityType: string,
    entityId: number,
    executionData: any
  ): Promise<number | null> {
    // Get all branches for this step
    const branchesResult = await this.db.prepare(`
      SELECT * FROM workflow_branches
      WHERE step_id = ?
      ORDER BY is_default ASC
    `).bind(step.id).all();

    // Evaluate each branch condition
    for (const branch of branchesResult.results as unknown as WorkflowBranch[]) {
      if (branch.is_default) {
        return branch.next_step_id;
      }

      try {
        const condition = JSON.parse(branch.branch_condition);
        const conditionMet = await this.evaluateConditionObject(
          condition,
          entityType,
          entityId,
          executionData
        );

        if (conditionMet) {
          return branch.next_step_id;
        }
      } catch (error) {
        console.error(`Error evaluating branch ${branch.id}:`, error);
      }
    }

    // No branch matched
    return null;
  }

  /**
   * Evaluate a condition object
   */
  private async evaluateConditionObject(
    condition: any,
    entityType: string,
    entityId: number,
    executionData: any
  ): Promise<boolean> {
    if (!condition) return true;

    // Handle AND conditions
    if (condition.and && Array.isArray(condition.and)) {
      for (const subCondition of condition.and) {
        const result = await this.evaluateConditionObject(
          subCondition,
          entityType,
          entityId,
          executionData
        );
        if (!result) return false;
      }
      return true;
    }

    // Handle OR conditions
    if (condition.or && Array.isArray(condition.or)) {
      for (const subCondition of condition.or) {
        const result = await this.evaluateConditionObject(
          subCondition,
          entityType,
          entityId,
          executionData
        );
        if (result) return true;
      }
      return false;
    }

    // Handle single condition
    const mockCondition: WorkflowCondition = {
      id: 0,
      step_id: 0,
      condition_type: condition.type,
      condition_operator: condition.operator,
      condition_value: condition.value,
      condition_config: condition.config ? JSON.stringify(condition.config) : null
    };

    return await this.evaluateCondition(mockCondition, entityType, entityId, executionData);
  }

  /**
   * Log a workflow error and notify admin
   */
  async logWorkflowError(
    executionId: number,
    workflowId: number,
    stepId: number | null,
    errorType: string,
    errorMessage: string,
    errorDetails: any
  ): Promise<void> {
    try {
      // Insert error log
      await this.db.prepare(`
        INSERT INTO workflow_errors (
          workflow_execution_id,
          workflow_id,
          step_id,
          error_type,
          error_message,
          error_details,
          created_at
        ) VALUES (?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
      `).bind(
        executionId,
        workflowId,
        stepId,
        errorType,
        errorMessage,
        JSON.stringify(errorDetails)
      ).run();

      // Send admin notification email
      await this.sendAdminErrorNotification(workflowId, errorType, errorMessage, errorDetails);
    } catch (error) {
      console.error('Error logging workflow error:', error);
    }
  }

  /**
   * Send error notification to admin
   */
  private async sendAdminErrorNotification(
    workflowId: number,
    errorType: string,
    errorMessage: string,
    errorDetails: any
  ): Promise<void> {
    try {
      const { sendEmail } = await import('../utils/email-helper');
      
      // Get workflow details
      const workflow = await this.db.prepare(`
        SELECT name FROM workflow_templates WHERE id = ?
      `).bind(workflowId).first() as any;

      const workflowName = workflow?.name || `Workflow #${workflowId}`;

      // Get admin email from system settings (or use default)
      const adminEmailSetting = await this.db.prepare(`
        SELECT setting_value FROM system_settings
        WHERE setting_key = 'admin_error_notification_email'
      `).first() as any;

      const adminEmail = adminEmailSetting?.setting_value || 'admin@example.com';

      // Prepare email content
      const subject = `Workflow Error: ${workflowName}`;
      const html = `
        <h2>Workflow Execution Error</h2>
        <p><strong>Workflow:</strong> ${workflowName}</p>
        <p><strong>Error Type:</strong> ${errorType}</p>
        <p><strong>Error Message:</strong> ${errorMessage}</p>
        <h3>Error Details:</h3>
        <pre>${JSON.stringify(errorDetails, null, 2)}</pre>
        <p><em>This is an automated notification from your workflow system.</em></p>
      `;

      const result = await sendEmail(this.env, {
        to: adminEmail,
        subject,
        html
      });

      if (result.success) {
        // Mark as notified
        await this.db.prepare(`
          UPDATE workflow_errors
          SET admin_notified = 1, admin_notified_at = CURRENT_TIMESTAMP
          WHERE workflow_id = ? AND error_type = ? AND admin_notified = 0
        `).bind(workflowId, errorType).run();
      }
    } catch (error) {
      console.error('Error sending admin notification:', error);
    }
  }

  /**
   * Get table name for entity type
   */
  private getTableNameForEntity(entityType: string): string {
    const mapping: Record<string, string> = {
      'candidate': 'candidates',
      'applicant': 'applicants',
      'caregiver': 'caregivers',
      'client': 'clients',
      'employee': 'office_employees'
    };
    return mapping[entityType] || entityType;
  }
}
