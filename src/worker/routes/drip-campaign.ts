import { Hono } from "hono";
import { JSONStorage } from "../utils/json-storage";

const app = new Hono<{ Bindings: Env }>();

/**
 * Email drip campaign sequence for caregiver recruitment
 * Using official Visiting Angels HTML email template
 */
const DRIP_CAMPAIGN_SEQUENCE = [
  {
    step: 1,
    delayDays: 0, // Immediate
    subject: "Join Our Caring Team at Visiting Angels",
    template: (firstName: string) => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body>
<table style="background-color: #f5f5f5; min-height: 100vh; font-family: Helvetica Neue, Helvetica, Arial, sans-serif;" width="100%" cellspacing="0" cellpadding="0">
<tbody>
<tr>
<td align="center" valign="top">
<table style="border-collapse: collapse; mso-table-lspace: 0pt; mso-table-rspace: 0pt; width: 100%; font-family: Helvetica Neue,Helvetica,Arial,sans-serif;" border="0" width="100%" cellspacing="0" cellpadding="0" bgcolor="#f5f5f5">
<tbody>
<tr>
<td style="padding: 20px 0; font-family: Helvetica Neue,Helvetica,Arial,sans-serif;" align="center">
<table style="border-collapse: collapse; mso-table-lspace: 0pt; mso-table-rspace: 0pt; max-width: 600px; width: 100%; border: 1px solid #e0e0e0; border-radius: 8px; box-shadow: 0 8px 25px rgba(0,0,0,0.12),0 4px 10px rgba(0,0,0,0.08); font-family: Helvetica Neue,Helvetica,Arial,sans-serif;" border="0" width="600" cellspacing="0" cellpadding="0" bgcolor="#ffffff">
<tbody>
<tr>
<td style="padding: 25px 30px 20px 30px; position: relative; overflow: hidden; border-radius: 8px 8px 0 0; mso-padding-alt: 25px 30px 20px 30px; font-family: Helvetica Neue,Helvetica,Arial,sans-serif;" bgcolor="#1a5a96">
<div style="position: absolute; top: 0; left: 0; right: 0; height: 4px; background: linear-gradient(90deg,#ffeb99,#a8e6cf,#ffd3b6); border-radius: 8px 8px 0 0;"></div>
<table style="border-collapse: collapse; mso-table-lspace: 0pt; mso-table-rspace: 0pt; width: 100%; font-family: Helvetica Neue,Helvetica,Arial,sans-serif;" border="0" width="100%" cellspacing="0" cellpadding="0">
<tbody>
<tr>
<td style="padding-right: 10px; mso-padding-alt: 0 20px 0 0; font-family: Helvetica Neue,Helvetica,Arial,sans-serif;" align="right" valign="middle" width="100"><img style="border: 0; outline: none; text-decoration: none; -ms-interpolation-mode: bicubic; display: block;" src="https://www.scvisitingangels.com/Email/images/Dove80x75-Transp.png" alt="Visiting Angels" width="80" height="75" /></td>
<td style="font-family: Helvetica Neue,Helvetica,Arial,sans-serif;" align="center" valign="middle">
<h1 style="margin: 0; font-size: 26px; line-height: 1.3; color: #ffffff; font-family: Helvetica Neue,Helvetica,Arial,sans-serif; font-weight: bold; letter-spacing: 0.5px;">Join Our Caring Team</h1>
<table style="border-collapse: collapse; mso-table-lspace: 0pt; mso-table-rspace: 0pt; margin: 10px auto;" border="0" width="90%" cellspacing="0" cellpadding="0" align="center">
<tbody>
<tr>
<td style="height: 2px; background-color: #ffeb99; font-size: 1px; line-height: 1px;" bgcolor="#ffeb99" height="2"></td>
</tr>
</tbody>
</table>
<div style="font-size: 17px; color: rgba(255,255,255,0.9); margin-top: 10px; font-family: Helvetica Neue,Helvetica,Arial,sans-serif; line-height: 1.4; letter-spacing: 0.3px;">Make a Difference Every Day</div>
</td>
</tr>
</tbody>
</table>
</td>
</tr>
<tr>
<td style="padding: 30px; border-radius: 0 0 8px 8px; mso-padding-alt: 30px; font-family: Helvetica Neue,Helvetica,Arial,sans-serif;" bgcolor="#ffffff">
<table style="border-collapse: collapse; mso-table-lspace: 0pt; mso-table-rspace: 0pt; width: 100%;" border="0" width="100%" cellspacing="0" cellpadding="0">
<tbody>
<tr>
<td style="padding: 0; font-family: Helvetica Neue, Helvetica, Arial, sans-serif; font-size: 16px; line-height: 1.5; color: #333333;">
<table style="width: 100%;" border="0" width="100%" cellspacing="0" cellpadding="0">
<tbody>
<tr>
<td style="padding: 5px 5px;">
<table style="width: 100%; background-color: #ffffff; margin-bottom: 20px;" border="0" width="100%" cellspacing="0" cellpadding="0">
<tbody>
<tr>
<td>
<div style="padding-top: 0;"><img style="display: block; margin-left: auto; margin-right: auto; text-decoration: none; border-radius: 6px; border: 1px solid #cfcfcf; max-width: 100%; height: auto;" src="https://www.jotform.com/uploads/DanielRadulescu/form_files/CG-blurredBG.68f6f973c2ab64.47488749.png" alt="" width="525" height="254" /></div>
</td>
</tr>
</tbody>
</table>
<table style="width: 100%; background-color: #ffffff; margin-bottom: 20px; font-family: Helvetica Neue,Helvetica,Arial,sans-serif;" border="0" width="100%" cellspacing="0" cellpadding="0">
<tbody>
<tr>
<td>
<p style="margin: 0 0 15px 0; color: #333333; font-size: 16px; line-height: 1.6; font-family: Helvetica Neue,Helvetica,Arial,sans-serif;">
Hi ${firstName || 'there'},
</p>
<p style="margin: 0 0 15px 0; color: #333333; font-size: 16px; line-height: 1.6; font-family: Helvetica Neue,Helvetica,Arial,sans-serif;">
Are you passionate about making a real difference in people's lives? At Visiting Angels, we're looking for compassionate caregivers like you to join our growing team in Greenville and Anderson County.
</p>
</td>
</tr>
</tbody>
</table>
<table style="width: 100%; background-color: #ffffff; margin-bottom: 5px; font-family: Helvetica Neue,Helvetica,Arial,sans-serif;" border="0" width="100%" cellspacing="0" cellpadding="0">
<tbody>
<tr>
<td style="padding: 10px 10px; font-family: Helvetica Neue,Helvetica,Arial,sans-serif;">
<div style="color: #02698e; font-weight: 600; margin-bottom: 12px; margin-top: 0; font-size: 18px; font-family: Helvetica Neue, Helvetica, Arial, sans-serif; padding-bottom: 12px; border-bottom: 2px solid #f0f0f0;">Why Join Visiting Angels?</div>
</td>
</tr>
</tbody>
</table>
<table style="width: 100%; border-radius: 6px; border: 1px solid #e0e0e0; overflow: hidden; margin-bottom: 20px; box-shadow: 0 8px 25px rgba(0,0,0,0.12),0 4px 10px rgba(0,0,0,0.08); font-family: Helvetica Neue,Helvetica,Arial,sans-serif;" border="0" width="100%" cellspacing="0" cellpadding="0">
<tbody>
<tr>
<td style="background-color: #f0f8ff; padding: 16px 20px; font-family: Helvetica Neue,Helvetica,Arial,sans-serif;">
<table style="font-family: Helvetica Neue,Helvetica,Arial,sans-serif;" border="0" width="100%" cellspacing="0" cellpadding="0">
<tbody>
<tr>
<td style="width: 8px; padding-right: 12px; font-family: Helvetica Neue,Helvetica,Arial,sans-serif;" valign="top" width="8">
<div style="width: 8px; height: 8px; background: #0e8f11; border-radius: 50%; margin-top: 6px;"></div>
</td>
<td style="font-family: Helvetica Neue, Helvetica, Arial, sans-serif;" valign="top">
<div style="color: #333333; font-size: 15px; line-height: 1.6; font-family: Helvetica Neue,Helvetica,Arial,sans-serif;"><strong>Competitive Pay:</strong> Starting at $15-18/hour with opportunities for advancement</div>
</td>
</tr>
</tbody>
</table>
</td>
</tr>
<tr>
<td style="background-color: #fffde7; padding: 16px 20px; font-family: Helvetica Neue,Helvetica,Arial,sans-serif;">
<table style="font-family: Helvetica Neue,Helvetica,Arial,sans-serif;" border="0" width="100%" cellspacing="0" cellpadding="0">
<tbody>
<tr>
<td style="width: 8px; padding-right: 12px; font-family: Helvetica Neue,Helvetica,Arial,sans-serif;" valign="top" width="8">
<div style="width: 8px; height: 8px; background: #8330cb; border-radius: 50%; margin-top: 6px;"></div>
</td>
<td style="font-family: Helvetica Neue, Helvetica, Arial, sans-serif;" valign="top">
<div style="color: #333333; font-size: 15px; line-height: 1.6; font-family: Helvetica Neue,Helvetica,Arial,sans-serif;"><strong>Flexible Scheduling:</strong> Choose shifts that fit your life and family commitments</div>
</td>
</tr>
</tbody>
</table>
</td>
</tr>
<tr>
<td style="background-color: #f0f8ff; padding: 16px 20px; font-family: Helvetica Neue,Helvetica,Arial,sans-serif;">
<table style="font-family: Helvetica Neue,Helvetica,Arial,sans-serif;" border="0" width="100%" cellspacing="0" cellpadding="0">
<tbody>
<tr>
<td style="width: 8px; padding-right: 12px; font-family: Helvetica Neue,Helvetica,Arial,sans-serif;" valign="top" width="8">
<div style="width: 8px; height: 8px; background: #0e8f11; border-radius: 50%; margin-top: 6px;"></div>
</td>
<td style="font-family: Helvetica Neue, Helvetica, Arial, sans-serif;" valign="top">
<div style="color: #333333; font-size: 15px; line-height: 1.6; font-family: Helvetica Neue,Helvetica,Arial,sans-serif;"><strong>Comprehensive Training:</strong> Ongoing support and professional development opportunities</div>
</td>
</tr>
</tbody>
</table>
</td>
</tr>
<tr>
<td style="background-color: #fffde7; padding: 16px 20px; font-family: Helvetica Neue,Helvetica,Arial,sans-serif;">
<table style="font-family: Helvetica Neue,Helvetica,Arial,sans-serif;" border="0" width="100%" cellspacing="0" cellpadding="0">
<tbody>
<tr>
<td style="width: 8px; padding-right: 12px; font-family: Helvetica Neue,Helvetica,Arial,sans-serif;" valign="top" width="8">
<div style="width: 8px; height: 8px; background: #8330cb; border-radius: 50%; margin-top: 6px;"></div>
</td>
<td style="font-family: Helvetica Neue, Helvetica, Arial, sans-serif;" valign="top">
<div style="color: #333333; font-size: 15px; line-height: 1.6; font-family: Helvetica Neue,Helvetica,Arial,sans-serif;"><strong>Meaningful Work:</strong> Build lasting relationships and make a real impact in your community</div>
</td>
</tr>
</tbody>
</table>
</td>
</tr>
</tbody>
</table>
<table style="width: 100%; background-color: #ffffff; margin: 20px 0; font-family: Helvetica Neue,Helvetica,Arial,sans-serif;" border="0" width="100%" cellspacing="0" cellpadding="0">
<tbody>
<tr>
<td style="text-align: center;">
<p style="margin: 0 0 20px 0; color: #333333; font-size: 16px; line-height: 1.6; font-family: Helvetica Neue,Helvetica,Arial,sans-serif;">
Whether you're an experienced CNA or looking to start your caregiving career, we'd love to hear from you. The application takes about 10 minutes to complete.
</p>
<a href="https://apply.scvisitingangels.com" style="display: inline-block; background-color: #1a5a96; color: #ffffff; padding: 15px 50px; text-decoration: none; border-radius: 6px; font-size: 18px; font-weight: bold; font-family: Helvetica Neue,Helvetica,Arial,sans-serif;">Apply Now</a>
</td>
</tr>
</tbody>
</table>
<table style="width: 100%; background-color: #ffffff; margin-bottom: 5px; font-family: Helvetica Neue,Helvetica,Arial,sans-serif;" border="0" width="100%" cellspacing="0" cellpadding="0">
<tbody>
<tr>
<td style="padding: 10px 10px; font-family: Helvetica Neue,Helvetica,Arial,sans-serif;">
<div style="color: #02698e; font-weight: 600; margin-bottom: 12px; margin-top: 0; font-size: 18px; font-family: Helvetica Neue, Helvetica, Arial, sans-serif; padding-bottom: 12px; border-bottom: 2px solid #f0f0f0;">Have Questions? Reach out!</div>
</td>
</tr>
</tbody>
</table>
<table style="border-collapse: collapse; mso-table-lspace: 0pt; mso-table-rspace: 0pt; width: 100%; border: 1px solid #e0e0e0; border-radius: 6px; box-shadow: 0 2px 8px rgba(0,0,0,0.06); font-family: Helvetica Neue,Helvetica,Arial,sans-serif;" border="0" width="100%" cellspacing="0" cellpadding="0" bgcolor="#f0f9f5">
<tbody>
<tr>
<td style="padding: 20px; font-family: Helvetica Neue,Helvetica,Arial,sans-serif;">
<p style="margin: 0 0 12px 0; color: #666666; font-size: 14px; line-height: 1.5; font-family: Helvetica Neue,Helvetica,Arial,sans-serif;">
Please feel free to contact our recruiting department at any time, and we would be happy to help you with any questions, concerns, or status updates.
</p>
<p style="margin: 0; color: #666666; font-size: 14px; line-height: 1.5; font-family: Helvetica Neue,Helvetica,Arial,sans-serif;">
Our phone number is <a style="color: #1a5a96; text-decoration: none; font-family: Helvetica Neue, Helvetica, Arial, sans-serif; font-weight: 500; border-bottom: 1px solid #a8e6cf; padding-bottom: 1px;" href="tel:8642446300">(864) 244-6300</a>, and our email is <a style="color: #1a5a96; text-decoration: none; font-family: Helvetica Neue, Helvetica, Arial, sans-serif; font-weight: 500; border-bottom: 1px solid #a8e6cf; padding-bottom: 1px;" href="mailto:jobs@scvisitingangels.com">jobs@scvisitingangels.com</a>.
</p>
</td>
</tr>
</tbody>
</table>
</td>
</tr>
</tbody>
</table>
</td>
</tr>
</tbody>
</table>
</td>
</tr>
<tr>
<td style="padding: 0; font-family: Helvetica Neue,Helvetica,Arial,sans-serif;">
<table style="border-collapse: collapse; mso-table-lspace: 0pt; mso-table-rspace: 0pt; width: 100%; font-family: Helvetica Neue,Helvetica,Arial,sans-serif;" border="0" width="100%" cellspacing="0" cellpadding="0" bgcolor="#1a1a2e">
<tbody>
<tr>
<td align="center">
<table style="border-collapse: collapse; mso-table-lspace: 0pt; mso-table-rspace: 0pt; width: 600px; max-width: 600px;" border="0" width="600" cellspacing="0" cellpadding="0">
<tbody>
<tr>
<td style="padding: 0;"><img style="display: block; width: 600px; height: 200px; -ms-interpolation-mode: bicubic; border: 2px solid #e0e0e0;" src="https://scvisitingangels.com/Email/images/VA-Footer.png" alt="" width="600" height="200" /></td>
</tr>
</tbody>
</table>
</td>
</tr>
<tr>
<td style="padding: 0; font-family: Helvetica Neue,Helvetica,Arial,sans-serif;">
<table style="border-collapse: collapse; mso-table-lspace: 0pt; mso-table-rspace: 0pt; width: 100%; font-family: Helvetica Neue,Helvetica,Arial,sans-serif;" border="0" width="100%" cellspacing="0" cellpadding="0" bgcolor="#238C7A">
<tbody>
<tr>
<td style="padding: 5; position: relative; height: 4px;" align="center" width="50"><img src="https://www.scvisitingangels.com/images/Trans-Dove64x64.png" alt="" width="20" height="20" /></td>
<td style="padding: 5px 5px; text-align: center; height: 20px; font-family: Helvetica Neue,Helvetica,Arial,sans-serif; font-size: 8.5px; color: #ffffff; line-height: 1.2;">Visiting Angels &bull; Senior Homecare by Angels &bull; 864-244-6300 &bull; www.VisitingAngels.com</td>
<td style="padding: 5; position: relative; height: 4px;" align="center" width="50"><img src="https://www.scvisitingangels.com/images/Trans-Dove64x64.png" alt="" width="20" height="20" /></td>
</tr>
</tbody>
</table>
<table style="border-collapse: collapse; mso-table-lspace: 0pt; mso-table-rspace: 0pt; width: 100%; font-family: Helvetica Neue,Helvetica,Arial,sans-serif;" border="0" width="100%" cellspacing="0" cellpadding="0">
<tbody>
<tr>
<td style="padding: 8px; text-align: center; background-color: #f5f5f5; font-size: 11px;">
<a href="{{unsubscribe_link}}" style="color: #1a5a96; text-decoration: none;">Unsubscribe from recruiting emails</a>
</td>
</tr>
</tbody>
</table>
<table style="border-collapse: collapse; mso-table-lspace: 0pt; mso-table-rspace: 0pt; width: 100%; font-family: Helvetica Neue,Helvetica,Arial,sans-serif;" border="0" width="100%" cellspacing="0" cellpadding="0">
<tbody>
<tr>
<td style="padding: 0; position: relative; height: 4px;">
<div style="height: 4px; background: linear-gradient(90deg,#ffeb99,#a8e6cf,#ffd3b6);"></div>
</td>
</tr>
</tbody>
</table>
</td>
</tr>
</tbody>
</table>
</td>
</tr>
</tbody>
</table>
</td>
</tr>
</tbody>
</table>
</td>
</tr>
</tbody>
</table>
</body>
</html>
    `
  },
  {
    step: 2,
    delayDays: 3,
    subject: "What It's Really Like to Work at Visiting Angels",
    template: (_firstName: string) => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body>
<!-- Email content continues with same structure but different messaging about testimonials -->
<p>Email 2: To be implemented with testimonials content using same template structure</p>
</body>
</html>
    `
  },
  {
    step: 3,
    delayDays: 7,
    subject: "Ready to Take the Next Step? We're Hiring Now",
    template: (_firstName: string) => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body>
<!-- Email content continues with same structure but different messaging about urgency -->
<p>Email 3: To be implemented with call-to-action content using same template structure</p>
</body>
</html>
    `
  },
  {
    step: 4,
    delayDays: 14,
    subject: "Final Reminder: Caregiver Positions Still Available",
    template: (_firstName: string) => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body>
<!-- Email content continues with same structure but different messaging as final reminder -->
<p>Email 4: To be implemented with final reminder content using same template structure</p>
</body>
</html>
    `
  }
];

// ============================================================================
// POST /api/drip-campaign/start - Start drip campaign for a lead
// ============================================================================
app.post("/drip-campaign/start", async (c) => {
  try {
    const { leadId } = await c.req.json();
    const storage = new JSONStorage(c.env.R2_BUCKET);
    
    const lead = await storage.getById("leads", leadId);
    
    if (!lead) {
      return c.json({ error: "Lead not found" }, 404);
    }
    
    if (lead.unsubscribed) {
      return c.json({ error: "Lead has unsubscribed" }, 400);
    }
    
    // Update lead status
    await storage.update("leads", leadId, {
      drip_campaign_status: 'active',
      drip_campaign_step: 1
    });
    
    // Send first email immediately
    await sendDripEmail(c.env, storage, lead, 1);
    
    return c.json({ 
      success: true,
      message: "Drip campaign started successfully" 
    });
  } catch (error: any) {
    console.error("Error starting drip campaign:", error);
    return c.json({ error: error.message }, 500);
  }
});

// ============================================================================
// POST /api/drip-campaign/process - Process and send next drip emails
// ============================================================================
app.post("/drip-campaign/process", async (c) => {
  try {
    const storage = new JSONStorage(c.env.R2_BUCKET);
    
    // Get all active leads in drip campaigns
    const activeLeads = await storage.query("leads", (r: any) => 
      r.drip_campaign_status === 'active' && !r.unsubscribed
    );
    
    const results = {
      processed: 0,
      sent: 0,
      errors: [] as string[]
    };
    
    for (const lead of activeLeads) {
      try {
        results.processed++;
        
        const currentStep = lead.drip_campaign_step || 1;
        const nextStep = currentStep + 1;
        
        // Check if there's a next step
        const nextEmail = DRIP_CAMPAIGN_SEQUENCE.find(e => e.step === nextStep);
        
        if (!nextEmail) {
          // Campaign complete
          await storage.update("leads", lead.id, {
            drip_campaign_status: 'completed'
          });
          continue;
        }
        
        // Check if enough time has passed
        const lastEmailRecord = await storage.query("lead_emails", (r: any) => 
          r.lead_id === lead.id && r.campaign_step === currentStep
        );
        
        if (lastEmailRecord.length > 0) {
          const lastSent = new Date(lastEmailRecord[0].sent_at);
          const daysSince = (Date.now() - lastSent.getTime()) / (1000 * 60 * 60 * 24);
          
          if (daysSince < nextEmail.delayDays) {
            continue; // Not time yet
          }
        }
        
        // Send next email
        await sendDripEmail(c.env, storage, lead, nextStep);
        
        // Update lead's current step
        await storage.update("leads", lead.id, {
          drip_campaign_step: nextStep,
          last_contacted_at: new Date().toISOString()
        });
        
        results.sent++;
      } catch (error: any) {
        results.errors.push(`Lead ${lead.id}: ${error.message}`);
      }
    }
    
    return c.json({ 
      success: true,
      results,
      message: `Processed ${results.processed} leads, sent ${results.sent} emails` 
    });
  } catch (error: any) {
    console.error("Error processing drip campaign:", error);
    return c.json({ error: error.message }, 500);
  }
});

// ============================================================================
// Helper function to send drip email
// ============================================================================
async function sendDripEmail(
  env: Env,
  storage: JSONStorage,
  lead: any,
  step: number
): Promise<void> {
  const emailTemplate = DRIP_CAMPAIGN_SEQUENCE.find(e => e.step === step);
  
  if (!emailTemplate) {
    throw new Error(`Email template for step ${step} not found`);
  }
  
  const unsubscribeLink = `https://apply.scvisitingangels.com/unsubscribe?lead=${lead.id}`;
  const htmlContent = emailTemplate.template(lead.first_name || '')
    .replace(/{{unsubscribe_link}}/g, unsubscribeLink);
  
  // Send email via Resend
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: "Visiting Angels <jobs@scvisitingangels.com>",
      to: [lead.email],
      subject: emailTemplate.subject,
      html: htmlContent,
    }),
  });
  
  if (!response.ok) {
    const errorData = await response.json() as { message?: string };
    throw new Error(`Failed to send email: ${errorData.message || 'Unknown error'}`);
  }
  
  const data = await response.json() as { id: string };
  
  // Log email sent
  await storage.create("lead_emails", {
    lead_id: lead.id,
    campaign_step: step,
    subject: emailTemplate.subject,
    sent_at: new Date().toISOString(),
    message_id: data.id,
    status: 'sent'
  });
}

// ============================================================================
// POST /api/drip-campaign/pause - Pause drip campaign for a lead
// ============================================================================
app.post("/drip-campaign/pause", async (c) => {
  try {
    const { leadId } = await c.req.json();
    const storage = new JSONStorage(c.env.R2_BUCKET);
    
    await storage.update("leads", leadId, {
      drip_campaign_status: 'paused'
    });
    
    return c.json({ 
      success: true,
      message: "Drip campaign paused successfully" 
    });
  } catch (error: any) {
    console.error("Error pausing drip campaign:", error);
    return c.json({ error: error.message }, 500);
  }
});

// ============================================================================
// POST /api/drip-campaign/resume - Resume drip campaign for a lead
// ============================================================================
app.post("/drip-campaign/resume", async (c) => {
  try {
    const { leadId } = await c.req.json();
    const storage = new JSONStorage(c.env.R2_BUCKET);
    
    const lead = await storage.getById("leads", leadId);
    
    if (!lead) {
      return c.json({ error: "Lead not found" }, 404);
    }
    
    if (lead.unsubscribed) {
      return c.json({ error: "Cannot resume campaign for unsubscribed lead" }, 400);
    }
    
    await storage.update("leads", leadId, {
      drip_campaign_status: 'active'
    });
    
    return c.json({ 
      success: true,
      message: "Drip campaign resumed successfully" 
    });
  } catch (error: any) {
    console.error("Error resuming drip campaign:", error);
    return c.json({ error: error.message }, 500);
  }
});

export default app;
