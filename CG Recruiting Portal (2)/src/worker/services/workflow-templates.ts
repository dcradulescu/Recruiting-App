/**
 * Pre-built workflow templates for status-based nurture campaigns
 */

export const STATUS_WORKFLOW_TEMPLATES = [
  {
    name: "CG-Candidate Nurture - Complete Application",
    description: "Nurture scraped candidates to complete their application",
    workflow_type: "email_drip",
    trigger_event: "status_changed_to_CG-candidate",
    category: "recruitment",
    is_template: false,
    is_active: true,
    steps: [
      {
        step_order: 1,
        step_type: "email",
        step_name: "Welcome & Invitation to Apply",
        action_type: "send_email",
        action_config: JSON.stringify({
          template_key: "candidate_welcome",
          subject: "Great to meet you! Let's get started",
          delay_hours: 0
        }),
        delay_config: JSON.stringify({ delay_hours: 0 })
      },
      {
        step_order: 2,
        step_type: "email",
        step_name: "Application Reminder (Day 3)",
        action_type: "send_email",
        action_config: JSON.stringify({
          template_key: "application_reminder",
          subject: "Ready to take the next step?",
          delay_hours: 72
        }),
        delay_config: JSON.stringify({ delay_hours: 72 }),
        condition_config: JSON.stringify({
          type: "status_not_changed",
          from_status: "CG-candidate"
        })
      },
      {
        step_order: 3,
        step_type: "email",
        step_name: "Final Application Reminder (Day 7)",
        action_type: "send_email",
        action_config: JSON.stringify({
          template_key: "final_application_reminder",
          subject: "We'd love to hear from you",
          delay_hours: 168
        }),
        delay_config: JSON.stringify({ delay_hours: 168 }),
        condition_config: JSON.stringify({
          type: "status_not_changed",
          from_status: "CG-candidate"
        })
      }
    ]
  },
  {
    name: "CG-Applicant Nurture - Complete Interview 1",
    description: "Guide applicants through first interview scheduling and preparation",
    workflow_type: "email_drip",
    trigger_event: "status_changed_to_CG-applicant",
    category: "recruitment",
    is_template: false,
    is_active: true,
    steps: [
      {
        step_order: 1,
        step_type: "email",
        step_name: "Application Received Confirmation",
        action_type: "send_email",
        action_config: JSON.stringify({
          template_key: "application_received",
          subject: "Application Received - Next Steps",
          delay_hours: 0
        }),
        delay_config: JSON.stringify({ delay_hours: 0 })
      },
      {
        step_order: 2,
        step_type: "email",
        step_name: "Interview 1 Invitation",
        action_type: "send_email",
        action_config: JSON.stringify({
          template_key: "interview1_invitation",
          subject: "Schedule Your First Interview",
          delay_hours: 24
        }),
        delay_config: JSON.stringify({ delay_hours: 24 })
      },
      {
        step_order: 3,
        step_type: "email",
        step_name: "Interview Preparation Tips",
        action_type: "send_email",
        action_config: JSON.stringify({
          template_key: "interview_prep",
          subject: "Prepare for Your Interview",
          delay_hours: 48
        }),
        delay_config: JSON.stringify({ delay_hours: 48 }),
        condition_config: JSON.stringify({
          type: "status_not_changed",
          from_status: "CG-applicant"
        })
      }
    ]
  },
  {
    name: "CG-Interview1 Complete - Schedule Interview 2",
    description: "Guide candidates who completed interview 1 to interview 2",
    workflow_type: "email_drip",
    trigger_event: "status_changed_to_CG-interview1",
    category: "recruitment",
    is_template: false,
    is_active: true,
    steps: [
      {
        step_order: 1,
        step_type: "email",
        step_name: "Interview 1 Thank You",
        action_type: "send_email",
        action_config: JSON.stringify({
          template_key: "interview1_thankyou",
          subject: "Thank you for interviewing with us!",
          delay_hours: 0
        }),
        delay_config: JSON.stringify({ delay_hours: 0 })
      },
      {
        step_order: 2,
        step_type: "email",
        step_name: "Interview 2 Invitation",
        action_type: "send_email",
        action_config: JSON.stringify({
          template_key: "interview2_invitation",
          subject: "You're moving forward - Schedule Interview 2",
          delay_hours: 24
        }),
        delay_config: JSON.stringify({ delay_hours: 24 })
      }
    ]
  },
  {
    name: "CG-Interview2 Complete - Orientation Info",
    description: "Provide orientation and onboarding information",
    workflow_type: "email_drip",
    trigger_event: "status_changed_to_CG-interview2",
    category: "recruitment",
    is_template: false,
    is_active: true,
    steps: [
      {
        step_order: 1,
        step_type: "email",
        step_name: "Interview 2 Thank You & Next Steps",
        action_type: "send_email",
        action_config: JSON.stringify({
          template_key: "interview2_thankyou",
          subject: "Great interview - Here's what's next",
          delay_hours: 0
        }),
        delay_config: JSON.stringify({ delay_hours: 0 })
      },
      {
        step_order: 2,
        step_type: "email",
        step_name: "Background Check & Documents",
        action_type: "send_email",
        action_config: JSON.stringify({
          template_key: "background_check_info",
          subject: "Background Check & Document Upload",
          delay_hours: 24
        }),
        delay_config: JSON.stringify({ delay_hours: 24 })
      }
    ]
  },
  {
    name: "CG-Orientation - Welcome to the Team",
    description: "Orientation welcome and training information",
    workflow_type: "email_drip",
    trigger_event: "status_changed_to_CG-orientation",
    category: "onboarding",
    is_template: false,
    is_active: true,
    steps: [
      {
        step_order: 1,
        step_type: "email",
        step_name: "Welcome to Orientation",
        action_type: "send_email",
        action_config: JSON.stringify({
          template_key: "orientation_welcome",
          subject: "Welcome! Your Orientation Starts Now",
          delay_hours: 0
        }),
        delay_config: JSON.stringify({ delay_hours: 0 })
      },
      {
        step_order: 2,
        step_type: "email",
        step_name: "First Week Checklist",
        action_type: "send_email",
        action_config: JSON.stringify({
          template_key: "orientation_checklist",
          subject: "Your First Week Checklist",
          delay_hours: 24
        }),
        delay_config: JSON.stringify({ delay_hours: 24 })
      }
    ]
  },
  {
    name: "CG-New Hire - Employee Success",
    description: "New hire support and resources",
    workflow_type: "email_drip",
    trigger_event: "status_changed_to_CG-new-hire",
    category: "onboarding",
    is_template: false,
    is_active: true,
    steps: [
      {
        step_order: 1,
        step_type: "email",
        step_name: "Welcome as New Hire",
        action_type: "send_email",
        action_config: JSON.stringify({
          template_key: "new_hire_welcome",
          subject: "Welcome to the Team!",
          delay_hours: 0
        }),
        delay_config: JSON.stringify({ delay_hours: 0 })
      },
      {
        step_order: 2,
        step_type: "email",
        step_name: "30-Day Check-in",
        action_type: "send_email",
        action_config: JSON.stringify({
          template_key: "new_hire_30day",
          subject: "How are you doing? 30-Day Check-in",
          delay_hours: 720
        }),
        delay_config: JSON.stringify({ delay_hours: 720 })
      }
    ]
  }
];

/**
 * Initialize workflow templates in database
 */
export async function initializeStatusWorkflows(db: D1Database): Promise<void> {
  for (const template of STATUS_WORKFLOW_TEMPLATES) {
    try {
      // Check if workflow already exists
      const existing = await db.prepare(`
        SELECT id FROM workflow_templates
        WHERE trigger_event = ?
      `).bind(template.trigger_event).first();

      if (existing) {
        console.log(`Workflow for ${template.trigger_event} already exists, skipping`);
        continue;
      }

      // Create workflow
      const workflowResult = await db.prepare(`
        INSERT INTO workflow_templates (
          name, description, workflow_type, trigger_event,
          category, is_template, is_active,
          created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
      `).bind(
        template.name,
        template.description,
        template.workflow_type,
        template.trigger_event,
        template.category,
        template.is_template ? 1 : 0,
        template.is_active ? 1 : 0
      ).run();

      const workflowId = workflowResult.meta.last_row_id;

      // Create workflow steps
      for (const step of template.steps) {
        await db.prepare(`
          INSERT INTO workflow_steps (
            workflow_id, step_order, step_type, step_name,
            action_type, action_config, condition_config,
            delay_config, is_active,
            created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
        `).bind(
          workflowId,
          step.step_order,
          step.step_type,
          step.step_name,
          step.action_type,
          step.action_config,
          step.condition_config || null,
          step.delay_config
        ).run();
      }

      console.log(`Created workflow: ${template.name}`);
    } catch (error) {
      console.error(`Error creating workflow ${template.name}:`, error);
    }
  }
}
