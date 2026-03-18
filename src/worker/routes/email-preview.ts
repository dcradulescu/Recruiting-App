import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";

const app = new Hono<{ Bindings: Env }>();

const SendTestEmailSchema = z.object({
  templateId: z.number().optional(),
  templateType: z.enum(['email_template', 'campaign', 'workflow', 'custom']),
  recipientEmail: z.string().email(),
  subjectLine: z.string(),
  htmlContent: z.string(),
  testData: z.record(z.any()).optional()
});

// Send test email
app.post("/test", zValidator("json", SendTestEmailSchema), async (c) => {
  try {
    const data = c.req.valid("json");
    const db = c.env.DB;
    const userId = c.req.header('X-User-ID') || 'system';

    // Replace test variables with sample data
    let processedHtml = data.htmlContent;
    let processedSubject = data.subjectLine;

    if (data.testData) {
      // Replace variables in HTML content
      for (const [key, value] of Object.entries(data.testData)) {
        const regex = new RegExp(`{{\\s*${key}\\s*}}`, 'g');
        processedHtml = processedHtml.replace(regex, String(value));
        processedSubject = processedSubject.replace(regex, String(value));
      }
    } else {
      // Replace with default test values
      processedHtml = processedHtml.replace(/{{.*?}}/g, '[TEST_VALUE]');
      processedSubject = processedSubject.replace(/{{.*?}}/g, '[TEST]');
    }

    // Send email using Mocha's email service with graceful dev mode handling
    const { sendEmail } = await import('../utils/email-helper');
    
    const result = await sendEmail(c.env, {
      to: data.recipientEmail,
      subject: `[TEST] ${processedSubject}`,
      html: processedHtml
    });

    if (!result.success) {
      throw new Error(result.error || 'Failed to send test email');
    }

    // Log test send
    await db.prepare(`
      INSERT INTO email_test_sends (
        template_id,
        template_type,
        recipient_email,
        subject_line,
        html_content,
        sent_by,
        sent_at,
        created_at
      ) VALUES (?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
    `).bind(
      data.templateId || null,
      data.templateType,
      data.recipientEmail,
      processedSubject,
      processedHtml,
      userId
    ).run();

    return c.json({
      success: true,
      message: 'Test email sent successfully'
    });
  } catch (error: any) {
    console.error("Error sending test email:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Preview email (returns rendered HTML)
app.post("/preview", async (c) => {
  try {
    const data = await c.req.json();
    
    // Replace variables with sample data
    let processedHtml = data.htmlContent || '';
    let processedSubject = data.subjectLine || '';

    const sampleData = data.testData || {
      firstName: 'John',
      lastName: 'Doe',
      email: 'john.doe@example.com',
      companyName: 'Your Company',
      position: 'Caregiver',
      date: new Date().toLocaleDateString(),
      time: '2:00 PM'
    };

    // Replace variables in HTML content
    for (const [key, value] of Object.entries(sampleData)) {
      const regex = new RegExp(`{{\\s*${key}\\s*}}`, 'g');
      processedHtml = processedHtml.replace(regex, String(value));
      processedSubject = processedSubject.replace(regex, String(value));
    }

    // Wrap in email template structure if not already wrapped
    const hasEmailStructure = processedHtml.includes('<html') || processedHtml.includes('<!DOCTYPE');
    
    if (!hasEmailStructure) {
      processedHtml = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      line-height: 1.6;
      color: #333;
      max-width: 600px;
      margin: 0 auto;
      padding: 20px;
    }
  </style>
</head>
<body>
  ${processedHtml}
</body>
</html>
      `.trim();
    }

    return c.json({
      subject: processedSubject,
      html: processedHtml,
      plainText: stripHtml(processedHtml)
    });
  } catch (error: any) {
    console.error("Error generating preview:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Get test send history
app.get("/history", async (c) => {
  try {
    const db = c.env.DB;
    const templateId = c.req.query("templateId");
    const limit = parseInt(c.req.query("limit") || "20");

    let query = "SELECT * FROM email_test_sends WHERE 1=1";
    const params: any[] = [];

    if (templateId) {
      query += " AND template_id = ?";
      params.push(templateId);
    }

    query += " ORDER BY sent_at DESC LIMIT ?";
    params.push(limit);

    const history = await db.prepare(query).bind(...params).all();

    return c.json({
      history: history.results
    });
  } catch (error: any) {
    console.error("Error fetching history:", error);
    return c.json({ error: error.message }, 500);
  }
});

/**
 * Strip HTML tags to get plain text
 */
function stripHtml(html: string): string {
  return html
    .replace(/<style[^>]*>.*?<\/style>/gs, '')
    .replace(/<script[^>]*>.*?<\/script>/gs, '')
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export default app;
