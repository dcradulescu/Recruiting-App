import { Hono } from "hono";
import {
  getApplicationReceivedEmail,
  getInterviewScheduledEmail,
  getJobOfferEmail,
  getOrientationScheduledEmail,
  type ApplicationReceivedEmailData,
  type InterviewScheduledEmailData,
  type JobOfferEmailData,
  type OrientationScheduledEmailData,
} from "../../shared/email-templates";

const app = new Hono<{ Bindings: Env }>();

/**
 * Send an email using Resend API
 */
async function sendEmail(
  env: Env,
  to: string,
  subject: string,
  html: string,
  text: string
): Promise<{ success: boolean; messageId?: string; error?: string }> {
  const RESEND_API_KEY = env.RESEND_API_KEY;
  
  if (!RESEND_API_KEY) {
    console.error("RESEND_API_KEY not configured");
    return { success: false, error: "Email service not configured" };
  }

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "Visiting Angels <jobs@scvisitingangels.com>",
        to: [to],
        subject,
        html,
        text,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json() as { message?: string };
      console.error("Resend API error:", errorData);
      return { success: false, error: errorData.message || "Failed to send email" };
    }

    const data = await response.json() as { id: string };
    return { success: true, messageId: data.id };
  } catch (error: any) {
    console.error("Error sending email:", error);
    return { success: false, error: error.message };
  }
}

// ============================================================================
// Email Sending Endpoints
// ============================================================================

// POST /api/emails/application-received
app.post("/emails/application-received", async (c) => {
  try {
    const body = await c.req.json();
    const data: ApplicationReceivedEmailData & { email: string } = body;

    const template = getApplicationReceivedEmail(data);
    const result = await sendEmail(c.env, data.email, template.subject, template.html, template.text);

    if (!result.success) {
      return c.json({ error: result.error }, 500);
    }

    return c.json({ 
      success: true, 
      messageId: result.messageId,
      message: "Application confirmation email sent successfully" 
    });
  } catch (error: any) {
    console.error("Error sending application received email:", error);
    return c.json({ error: error.message }, 500);
  }
});

// POST /api/emails/interview-scheduled
app.post("/emails/interview-scheduled", async (c) => {
  try {
    const body = await c.req.json();
    const data: InterviewScheduledEmailData & { email: string } = body;

    const template = getInterviewScheduledEmail(data);
    const result = await sendEmail(c.env, data.email, template.subject, template.html, template.text);

    if (!result.success) {
      return c.json({ error: result.error }, 500);
    }

    return c.json({ 
      success: true, 
      messageId: result.messageId,
      message: "Interview scheduled email sent successfully" 
    });
  } catch (error: any) {
    console.error("Error sending interview scheduled email:", error);
    return c.json({ error: error.message }, 500);
  }
});

// POST /api/emails/job-offer
app.post("/emails/job-offer", async (c) => {
  try {
    const body = await c.req.json();
    const data: JobOfferEmailData & { email: string } = body;

    const template = getJobOfferEmail(data);
    const result = await sendEmail(c.env, data.email, template.subject, template.html, template.text);

    if (!result.success) {
      return c.json({ error: result.error }, 500);
    }

    return c.json({ 
      success: true, 
      messageId: result.messageId,
      message: "Job offer email sent successfully" 
    });
  } catch (error: any) {
    console.error("Error sending job offer email:", error);
    return c.json({ error: error.message }, 500);
  }
});

// POST /api/emails/orientation-scheduled
app.post("/emails/orientation-scheduled", async (c) => {
  try {
    const body = await c.req.json();
    const data: OrientationScheduledEmailData & { email: string } = body;

    const template = getOrientationScheduledEmail(data);
    const result = await sendEmail(c.env, data.email, template.subject, template.html, template.text);

    if (!result.success) {
      return c.json({ error: result.error }, 500);
    }

    return c.json({ 
      success: true, 
      messageId: result.messageId,
      message: "Orientation scheduled email sent successfully" 
    });
  } catch (error: any) {
    console.error("Error sending orientation scheduled email:", error);
    return c.json({ error: error.message }, 500);
  }
});

// GET /api/emails/preview/:template - Preview email templates
app.get("/emails/preview/:template", async (c) => {
  const template = c.req.param("template");

  const sampleData = {
    applicationReceived: {
      firstName: "Jane",
      lastName: "Doe",
    } as ApplicationReceivedEmailData,
    interviewScheduled: {
      firstName: "Jane",
      lastName: "Doe",
      interviewType: "phone" as const,
      interviewDate: "January 20, 2026",
      interviewTime: "2:00 PM EST",
      interviewerName: "Sarah Johnson",
    } as InterviewScheduledEmailData,
    jobOffer: {
      firstName: "Jane",
      lastName: "Doe",
      position: "Home Health Aide",
      startDate: "February 1, 2026",
      hourlyRate: "$16.00/hour",
    } as JobOfferEmailData,
    orientationScheduled: {
      firstName: "Jane",
      lastName: "Doe",
      orientationDate: "January 25, 2026",
      orientationTime: "9:00 AM EST",
      location: "Visiting Angels Office, 123 Main St, Greenville, SC",
      documentsNeeded: [
        "Valid Driver's License or State ID",
        "Social Security Card",
        "Proof of Address (utility bill or lease agreement)",
        "Certifications (CNA, CPR, etc.)",
      ],
    } as OrientationScheduledEmailData,
  };

  let emailTemplate;

  switch (template) {
    case "application-received":
      emailTemplate = getApplicationReceivedEmail(sampleData.applicationReceived);
      break;
    case "interview-scheduled":
      emailTemplate = getInterviewScheduledEmail(sampleData.interviewScheduled);
      break;
    case "job-offer":
      emailTemplate = getJobOfferEmail(sampleData.jobOffer);
      break;
    case "orientation-scheduled":
      emailTemplate = getOrientationScheduledEmail(sampleData.orientationScheduled);
      break;
    default:
      return c.json({ error: "Template not found" }, 404);
  }

  return c.html(emailTemplate.html);
});

export default app;
