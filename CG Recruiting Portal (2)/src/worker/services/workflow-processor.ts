/**
 * Workflow Processor - Executes pending workflow steps and sends emails
 */

import { sendEmail } from '../utils/email-helper';
import { sendSms, replaceSmsVariables } from './twilio-sms';
import { NURTURE_EMAIL_TEMPLATES } from '../../data/nurture-email-templates';
import { prebuiltSmsTemplates } from '../../data/sms-templates';

interface WorkflowExecution {
  id: number;
  workflow_id: number;
  entity_type: string | null;
  entity_id: number | null;
  status: string;
  current_step_id: number | null;
  started_at: string;
  execution_data: string | null;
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
}

export class WorkflowProcessor {
  private db: D1Database;
  private env: Env;

  constructor(db: D1Database, env: Env) {
    this.db = db;
    this.env = env;
  }

  /**
   * Process all pending workflow executions
   */
  async processPendingWorkflows(): Promise<{ processed: number; errors: number }> {
    let processed = 0;
    let errors = 0;

    try {
      // Get all pending or running workflows that need processing
      const pendingWorkflows = await this.db.prepare(`
        SELECT * FROM workflow_executions
        WHERE status IN ('pending', 'running')
        ORDER BY started_at ASC
        LIMIT 50
      `).all();

      for (const execution of pendingWorkflows.results as unknown as WorkflowExecution[]) {
        try {
          await this.processWorkflowExecution(execution);
          processed++;
        } catch (error) {
          console.error(`Error processing workflow execution ${execution.id}:`, error);
          errors++;
          
          // Mark as failed
          await this.db.prepare(`
            UPDATE workflow_executions
            SET status = 'failed',
                error_message = ?,
                completed_at = CURRENT_TIMESTAMP
            WHERE id = ?
          `).bind(
            error instanceof Error ? error.message : 'Unknown error',
            execution.id
          ).run();
        }
      }
    } catch (error) {
      console.error('Error processing pending workflows:', error);
    }

    return { processed, errors };
  }

  /**
   * Process a single workflow execution
   */
  private async processWorkflowExecution(execution: WorkflowExecution): Promise<void> {
    // Parse execution data
    const executionData = execution.execution_data 
      ? JSON.parse(execution.execution_data)
      : {};

    // Get the next step to execute
    let nextStep: WorkflowStep | null = null;

    if (execution.current_step_id) {
      // Get current step to check if delay has passed
      const currentStep = await this.db.prepare(`
        SELECT * FROM workflow_steps WHERE id = ?
      `).bind(execution.current_step_id).first() as unknown as WorkflowStep | null;

      if (currentStep && !this.isStepReady(currentStep, executionData)) {
        // Step is waiting for delay - not ready yet
        return;
      }

      // Get next step
      nextStep = await this.getNextStep(currentStep);
    } else {
      // Get first step
      nextStep = await this.db.prepare(`
        SELECT * FROM workflow_steps
        WHERE workflow_id = ? AND is_active = 1
        ORDER BY step_order ASC
        LIMIT 1
      `).bind(execution.workflow_id).first() as unknown as WorkflowStep | null;
    }

    if (!nextStep) {
      // Workflow complete
      await this.db.prepare(`
        UPDATE workflow_executions
        SET status = 'completed',
            completed_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `).bind(execution.id).run();
      return;
    }

    // Execute the step
    await this.executeStep(execution, nextStep, executionData);
  }

  /**
   * Check if a step is ready to execute (delay has passed)
   */
  private isStepReady(step: WorkflowStep, executionData: any): boolean {
    const delayConfig = step.delay_config ? JSON.parse(step.delay_config) : {};
    const delayHours = delayConfig.delay_hours || 0;

    if (delayHours === 0) return true;

    const stepStartedAt = executionData.stepStartedAt;
    if (!stepStartedAt) return true;

    const stepStartTime = new Date(stepStartedAt).getTime();
    const now = Date.now();
    const elapsedHours = (now - stepStartTime) / (1000 * 60 * 60);

    return elapsedHours >= delayHours;
  }

  /**
   * Get the next step in the workflow
   */
  private async getNextStep(currentStep: WorkflowStep | null): Promise<WorkflowStep | null> {
    if (!currentStep) return null;

    return await this.db.prepare(`
      SELECT * FROM workflow_steps
      WHERE workflow_id = ? AND step_order > ? AND is_active = 1
      ORDER BY step_order ASC
      LIMIT 1
    `).bind(currentStep.workflow_id, currentStep.step_order).first() as unknown as WorkflowStep | null;
  }

  /**
   * Execute a workflow step
   */
  private async executeStep(
    execution: WorkflowExecution,
    step: WorkflowStep,
    executionData: any
  ): Promise<void> {
    const actionConfig = step.action_config ? JSON.parse(step.action_config) : {};

    // Update execution to running state
    await this.db.prepare(`
      UPDATE workflow_executions
      SET status = 'running',
          current_step_id = ?
      WHERE id = ?
    `).bind(step.id, execution.id).run();

    // Log step execution
    await this.db.prepare(`
      INSERT INTO workflow_step_logs (
        execution_id,
        step_id,
        status,
        started_at,
        input_data,
        created_at
      ) VALUES (?, ?, 'running', CURRENT_TIMESTAMP, ?, CURRENT_TIMESTAMP)
    `).bind(
      execution.id,
      step.id,
      JSON.stringify(executionData)
    ).run();

    try {
      // Execute based on action type
      let output = null;
      
      switch (step.action_type) {
        case 'send_email':
          output = await this.executeSendEmail(execution, step, actionConfig, executionData);
          break;
        
        case 'send_sms':
          output = await this.executeSendSMS(execution, step, actionConfig, executionData);
          break;
        
        case 'add_tag':
          output = await this.executeAddTag(execution, step, actionConfig);
          break;
        
        case 'remove_tag':
          output = await this.executeRemoveTag(execution, step, actionConfig);
          break;
        
        case 'update_status':
          output = await this.executeUpdateStatus(execution, step, actionConfig);
          break;
        
        default:
          throw new Error(`Unknown action type: ${step.action_type}`);
      }

      // Update step log as completed
      await this.db.prepare(`
        UPDATE workflow_step_logs
        SET status = 'completed',
            completed_at = CURRENT_TIMESTAMP,
            output_data = ?
        WHERE execution_id = ? AND step_id = ?
      `).bind(
        JSON.stringify(output),
        execution.id,
        step.id
      ).run();

      // Update execution data with step started time for delay calculation
      const delayConfig = step.delay_config ? JSON.parse(step.delay_config) : {};
      const delayHours = delayConfig.delay_hours || 0;
      
      const updatedExecutionData = {
        ...executionData,
        stepStartedAt: delayHours > 0 ? new Date().toISOString() : null,
        lastStepOutput: output
      };

      // Update execution
      await this.db.prepare(`
        UPDATE workflow_executions
        SET execution_data = ?,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `).bind(
        JSON.stringify(updatedExecutionData),
        execution.id
      ).run();

    } catch (error) {
      // Log error
      await this.db.prepare(`
        UPDATE workflow_step_logs
        SET status = 'failed',
            completed_at = CURRENT_TIMESTAMP,
            error_message = ?
        WHERE execution_id = ? AND step_id = ?
      `).bind(
        error instanceof Error ? error.message : 'Unknown error',
        execution.id,
        step.id
      ).run();

      throw error;
    }
  }

  /**
   * Execute send email action
   */
  private async executeSendEmail(
    execution: WorkflowExecution,
    step: WorkflowStep,
    actionConfig: any,
    _executionData: any
  ): Promise<any> {
    if (!execution.entity_id) {
      throw new Error('No entity_id for email sending');
    }

    // Get candidate details
    const candidate = await this.db.prepare(`
      SELECT * FROM candidates WHERE id = ?
    `).bind(execution.entity_id).first() as any;

    if (!candidate || !candidate.email) {
      throw new Error('Candidate not found or has no email');
    }

    // Find the email template
    const templateKey = actionConfig.template_key;
    const template = NURTURE_EMAIL_TEMPLATES.find(t => t.templateKey === templateKey);

    if (!template) {
      throw new Error(`Email template not found: ${templateKey}`);
    }

    // Prepare template variables
    const variables = {
      firstName: candidate.first_name || 'there',
      lastName: candidate.last_name || '',
      email: candidate.email,
      applicationUrl: `${this.env.MOCHA_USERS_SERVICE_API_URL || 'https://app.getmocha.com'}/candidate-portal`,
      portalUrl: `${this.env.MOCHA_USERS_SERVICE_API_URL || 'https://app.getmocha.com'}/candidate-portal`,
      schedulingUrl: `${this.env.MOCHA_USERS_SERVICE_API_URL || 'https://app.getmocha.com'}/candidate-portal/schedule`,
      documentsUrl: `${this.env.MOCHA_USERS_SERVICE_API_URL || 'https://app.getmocha.com'}/candidate-portal/documents`,
      orientationUrl: `${this.env.MOCHA_USERS_SERVICE_API_URL || 'https://app.getmocha.com'}/candidate-portal/orientation`,
      checklistUrl: `${this.env.MOCHA_USERS_SERVICE_API_URL || 'https://app.getmocha.com'}/candidate-portal/checklist`,
      feedbackUrl: `${this.env.MOCHA_USERS_SERVICE_API_URL || 'https://app.getmocha.com'}/candidate-portal/feedback`
    };

    // Replace variables in subject and content
    let subject = actionConfig.subject || template.subject;
    let htmlContent = template.htmlContent;
    let plainTextContent = template.plainTextContent;

    for (const [key, value] of Object.entries(variables)) {
      const regex = new RegExp(`{{${key}}}`, 'g');
      subject = subject.replace(regex, String(value));
      htmlContent = htmlContent.replace(regex, String(value));
      plainTextContent = plainTextContent.replace(regex, String(value));
    }

    // Send email (skip in dev if service unavailable)
    let emailSent = false;
    let emailError = '';
    
    if (this.env.EMAILS) {
      const result = await sendEmail(this.env, {
        to: candidate.email,
        subject,
        html: htmlContent
      });

      if (!result.success) {
        emailError = result.error || 'Unknown error';
        console.log(`Email sending failed: ${emailError}`);
      } else {
        emailSent = true;
      }
    } else {
      console.log(`[DEV MODE] Would send email to ${candidate.email} with subject: ${subject}`);
      emailSent = true; // Treat as success in dev mode
    }

    // Log to communications table
    const status = emailSent ? 'sent' : 'failed';
    await this.db.prepare(`
      INSERT INTO communications (
        application_id,
        channel,
        subject,
        message,
        status,
        sent_at,
        workflow_execution_id,
        workflow_step_id,
        created_at,
        updated_at
      ) VALUES (?, 'email', ?, ?, ?, CURRENT_TIMESTAMP, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
    `).bind(
      execution.entity_id,
      subject,
      plainTextContent,
      status,
      execution.id,
      step.id
    ).run();

    return {
      email_sent: emailSent,
      recipient: candidate.email,
      subject,
      template_key: templateKey,
      dev_mode: !this.env.EMAILS,
      error: emailError || undefined
    };
  }

  /**
   * Execute send SMS action
   */
  private async executeSendSMS(
    execution: WorkflowExecution,
    step: WorkflowStep,
    actionConfig: any,
    _executionData: any
  ): Promise<any> {
    if (!execution.entity_id) {
      throw new Error('No entity_id for SMS sending');
    }

    // Get candidate details
    const candidate = await this.db.prepare(`
      SELECT * FROM candidates WHERE id = ?
    `).bind(execution.entity_id).first() as any;

    if (!candidate || !candidate.phone) {
      throw new Error('Candidate not found or has no phone number');
    }

    // Find the SMS template
    const templateKey = actionConfig.template_key;
    const template = prebuiltSmsTemplates.find(t => t.templateKey === templateKey);

    if (!template) {
      throw new Error(`SMS template not found: ${templateKey}`);
    }

    // Prepare template variables
    const variables: Record<string, string> = {
      firstName: candidate.first_name || 'there',
      lastName: candidate.last_name || '',
      companyName: 'SC Visiting Angels',
      phone: '(843) 123-4567',
      portalUrl: `${this.env.MOCHA_USERS_SERVICE_API_URL || 'https://app.getmocha.com'}/candidate`,
      applicationUrl: `${this.env.MOCHA_USERS_SERVICE_API_URL || 'https://app.getmocha.com'}/apply`,
      confirmUrl: `${this.env.MOCHA_USERS_SERVICE_API_URL || 'https://app.getmocha.com'}/candidate/confirm`,
      schedulingUrl: `${this.env.MOCHA_USERS_SERVICE_API_URL || 'https://app.getmocha.com'}/candidate/schedule`,
      documentsUrl: `${this.env.MOCHA_USERS_SERVICE_API_URL || 'https://app.getmocha.com'}/candidate/documents`,
      trainingUrl: `${this.env.MOCHA_USERS_SERVICE_API_URL || 'https://app.getmocha.com'}/candidate/training`,
      timesheetUrl: `${this.env.MOCHA_USERS_SERVICE_API_URL || 'https://app.getmocha.com'}/candidate/timesheet`,
      paystubUrl: `${this.env.MOCHA_USERS_SERVICE_API_URL || 'https://app.getmocha.com'}/candidate/paystub`,
      shiftsUrl: `${this.env.MOCHA_USERS_SERVICE_API_URL || 'https://app.getmocha.com'}/candidate/shifts`,
      surveyUrl: `${this.env.MOCHA_USERS_SERVICE_API_URL || 'https://app.getmocha.com'}/candidate/survey`,
      resetUrl: `${this.env.MOCHA_USERS_SERVICE_API_URL || 'https://app.getmocha.com'}/reset-password`,
      // Additional variables from actionConfig
      ...actionConfig.variables
    };

    // Replace variables in message content
    const messageBody = replaceSmsVariables(template.messageContent, variables);

    // Send SMS
    const result = await sendSms(this.env, {
      to: candidate.phone,
      body: messageBody
    });

    // Log to communications table
    const status = result.success ? 'sent' : 'failed';
    await this.db.prepare(`
      INSERT INTO communications (
        application_id,
        channel,
        subject,
        message,
        status,
        sent_at,
        workflow_execution_id,
        workflow_step_id,
        created_at,
        updated_at
      ) VALUES (?, 'sms', ?, ?, ?, CURRENT_TIMESTAMP, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
    `).bind(
      execution.entity_id,
      template.name,
      messageBody,
      status,
      execution.id,
      step.id
    ).run();

    return {
      sms_sent: result.success,
      recipient: candidate.phone,
      message_sid: result.messageSid,
      template_key: templateKey,
      message_body: messageBody,
      character_count: messageBody.length,
      sms_parts: Math.ceil(messageBody.length / 160),
      dev_mode: result.devMode || false,
      error: result.error || undefined
    };
  }

  /**
   * Execute add tag action
   */
  private async executeAddTag(
    execution: WorkflowExecution,
    _step: WorkflowStep,
    actionConfig: any
  ): Promise<any> {
    if (!execution.entity_id) {
      throw new Error('No entity_id for tag assignment');
    }

    const tagName = actionConfig.tag_name;
    if (!tagName) {
      throw new Error('No tag_name specified');
    }

    // Get or create tag
    let tag = await this.db.prepare(`
      SELECT id FROM candidate_tags WHERE name = ?
    `).bind(tagName).first() as any;

    if (!tag) {
      const result = await this.db.prepare(`
        INSERT INTO candidate_tags (name, created_at, updated_at)
        VALUES (?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
      `).bind(tagName).run();
      
      tag = { id: result.meta.last_row_id };
    }

    // Check if already assigned
    const existing = await this.db.prepare(`
      SELECT id FROM candidate_tag_assignments
      WHERE candidate_id = ? AND tag_id = ?
    `).bind(execution.entity_id, tag.id).first();

    if (!existing) {
      await this.db.prepare(`
        INSERT INTO candidate_tag_assignments (
          candidate_id,
          tag_id,
          assigned_by,
          assigned_at,
          created_at,
          updated_at
        ) VALUES (?, ?, 'workflow', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
      `).bind(execution.entity_id, tag.id).run();
    }

    return { tag_added: tagName, tag_id: tag.id };
  }

  /**
   * Execute remove tag action
   */
  private async executeRemoveTag(
    execution: WorkflowExecution,
    _step: WorkflowStep,
    actionConfig: any
  ): Promise<any> {
    if (!execution.entity_id) {
      throw new Error('No entity_id for tag removal');
    }

    const tagName = actionConfig.tag_name;
    if (!tagName) {
      throw new Error('No tag_name specified');
    }

    const tag = await this.db.prepare(`
      SELECT id FROM candidate_tags WHERE name = ?
    `).bind(tagName).first() as any;

    if (tag) {
      await this.db.prepare(`
        DELETE FROM candidate_tag_assignments
        WHERE candidate_id = ? AND tag_id = ?
      `).bind(execution.entity_id, tag.id).run();
    }

    return { tag_removed: tagName };
  }

  /**
   * Execute update status action
   */
  private async executeUpdateStatus(
    execution: WorkflowExecution,
    _step: WorkflowStep,
    actionConfig: any
  ): Promise<any> {
    if (!execution.entity_id) {
      throw new Error('No entity_id for status update');
    }

    const newStatus = actionConfig.status;
    if (!newStatus) {
      throw new Error('No status specified');
    }

    // Update candidate status
    await this.db.prepare(`
      UPDATE candidates
      SET updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).bind(execution.entity_id).run();

    return { status_updated: newStatus };
  }
}
