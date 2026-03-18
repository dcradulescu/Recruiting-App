import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";

const app = new Hono<{ Bindings: Env }>();

const CreateCampaignSchema = z.object({
  name: z.string(),
  description: z.string().optional(),
  campaignType: z.enum(['email', 'sms', 'both']),
  channel: z.enum(['email', 'sms']),
  subjectLine: z.string().optional(),
  fromName: z.string().optional(),
  fromEmail: z.string().optional(),
  replyTo: z.string().optional(),
  templateId: z.number().optional(),
  listType: z.enum(['all', 'filtered', 'manual']),
  listFilterConfig: z.string().optional(),
  scheduledAt: z.string().optional(),
  recipientIds: z.array(z.number()).optional()
});

const CreateAbTestSchema = z.object({
  campaignId: z.number(),
  testName: z.string(),
  variantASubject: z.string().optional(),
  variantAContent: z.string().optional(),
  variantBSubject: z.string().optional(),
  variantBContent: z.string().optional(),
  splitPercentage: z.number().min(10).max(90).default(50),
  testDurationHours: z.number().min(1).max(72).default(24)
});

// Create campaign
app.post("/", zValidator("json", CreateCampaignSchema), async (c) => {
  try {
    const data = c.req.valid("json");
    const db = c.env.DB;

    const result = await db.prepare(`
      INSERT INTO campaigns (
        name,
        description,
        campaign_type,
        status,
        channel,
        subject_line,
        from_name,
        from_email,
        reply_to,
        template_id,
        list_type,
        list_filter_config,
        scheduled_at,
        created_at,
        updated_at
      ) VALUES (?, ?, ?, 'draft', ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
    `).bind(
      data.name,
      data.description || null,
      data.campaignType,
      data.channel,
      data.subjectLine || null,
      data.fromName || null,
      data.fromEmail || null,
      data.replyTo || null,
      data.templateId || null,
      data.listType,
      data.listFilterConfig || null,
      data.scheduledAt || null
    ).run();

    const campaignId = result.meta.last_row_id;

    // Add manual recipients if provided
    if (data.recipientIds && data.recipientIds.length > 0) {
      for (const recipientId of data.recipientIds) {
        // Get recipient details
        const recipient = await db.prepare(`
          SELECT id, email, phone_mobile, first_name, last_name
          FROM candidates
          WHERE id = ?
        `).bind(recipientId).first() as any;

        if (recipient) {
          await db.prepare(`
            INSERT INTO campaign_recipients (
              campaign_id,
              recipient_type,
              recipient_id,
              recipient_email,
              recipient_phone,
              recipient_name,
              status,
              created_at,
              updated_at
            ) VALUES (?, 'candidate', ?, ?, ?, ?, 'pending', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
          `).bind(
            campaignId,
            recipient.id,
            recipient.email,
            recipient.phone_mobile,
            `${recipient.first_name || ''} ${recipient.last_name || ''}`.trim()
          ).run();
        }
      }

      // Update recipient count
      const recipientCount = data.recipientIds.length;
      await db.prepare(`
        UPDATE campaigns
        SET total_recipients = ?
        WHERE id = ?
      `).bind(recipientCount, campaignId).run();
    }

    return c.json({
      success: true,
      campaignId
    }, 201);
  } catch (error: any) {
    console.error("Error creating campaign:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Get campaigns
app.get("/", async (c) => {
  try {
    const db = c.env.DB;
    const status = c.req.query("status");
    const channel = c.req.query("channel");

    let query = "SELECT * FROM campaigns WHERE 1=1";
    const params: any[] = [];

    if (status) {
      query += " AND status = ?";
      params.push(status);
    }

    if (channel) {
      query += " AND channel = ?";
      params.push(channel);
    }

    query += " ORDER BY created_at DESC LIMIT 100";

    const campaigns = await db.prepare(query).bind(...params).all();

    return c.json({
      campaigns: campaigns.results
    });
  } catch (error: any) {
    console.error("Error fetching campaigns:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Get campaign by ID with full details
app.get("/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const db = c.env.DB;

    const campaign = await db.prepare("SELECT * FROM campaigns WHERE id = ?").bind(id).first();

    if (!campaign) {
      return c.json({ error: "Campaign not found" }, 404);
    }

    // Get recipient stats
    const recipients = await db.prepare(`
      SELECT 
        status,
        COUNT(*) as count
      FROM campaign_recipients
      WHERE campaign_id = ?
      GROUP BY status
    `).bind(id).all();

    // Get A/B test if exists
    const abTest = await db.prepare(`
      SELECT * FROM campaign_ab_tests WHERE campaign_id = ?
    `).bind(id).first();

    return c.json({
      campaign,
      recipientStats: recipients.results,
      abTest
    });
  } catch (error: any) {
    console.error("Error fetching campaign:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Update campaign
app.put("/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const data = await c.req.json();
    const db = c.env.DB;

    await db.prepare(`
      UPDATE campaigns
      SET 
        name = ?,
        description = ?,
        subject_line = ?,
        scheduled_at = ?,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).bind(
      data.name,
      data.description || null,
      data.subjectLine || null,
      data.scheduledAt || null,
      id
    ).run();

    return c.json({ success: true });
  } catch (error: any) {
    console.error("Error updating campaign:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Send/schedule campaign
app.post("/:id/send", async (c) => {
  try {
    const id = c.req.param("id");
    const db = c.env.DB;

    // Update campaign status
    await db.prepare(`
      UPDATE campaigns
      SET 
        status = 'sending',
        sent_at = CURRENT_TIMESTAMP,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).bind(id).run();

    // In a real implementation, this would trigger the actual sending process
    // For now, we'll just mark it as sent
    await db.prepare(`
      UPDATE campaigns
      SET 
        status = 'sent',
        completed_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).bind(id).run();

    return c.json({ success: true });
  } catch (error: any) {
    console.error("Error sending campaign:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Track email open
app.get("/:id/track/open/:recipientId", async (c) => {
  try {
    const campaignId = c.req.param("id");
    const recipientId = c.req.param("recipientId");
    const db = c.env.DB;

    // Update recipient record
    await db.prepare(`
      UPDATE campaign_recipients
      SET 
        opened_at = COALESCE(opened_at, CURRENT_TIMESTAMP),
        open_count = open_count + 1,
        updated_at = CURRENT_TIMESTAMP
      WHERE campaign_id = ? AND id = ?
    `).bind(campaignId, recipientId).run();

    // Update campaign stats
    await db.prepare(`
      UPDATE campaigns
      SET 
        total_opened = (
          SELECT COUNT(DISTINCT id)
          FROM campaign_recipients
          WHERE campaign_id = ? AND opened_at IS NOT NULL
        )
      WHERE id = ?
    `).bind(campaignId, campaignId).run();

    // Return 1x1 transparent pixel
    const pixel = Buffer.from(
      'R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7',
      'base64'
    );

    return new Response(pixel, {
      headers: {
        'Content-Type': 'image/gif',
        'Cache-Control': 'no-cache, no-store, must-revalidate'
      }
    });
  } catch (error: any) {
    console.error("Error tracking open:", error);
    return c.text("Error", 500);
  }
});

// Track link click
app.get("/:id/track/click/:linkId/:recipientId", async (c) => {
  try {
    const campaignId = c.req.param("id");
    const linkId = c.req.param("linkId");
    const recipientId = c.req.param("recipientId");
    const db = c.env.DB;

    // Get the original URL
    const link = await db.prepare(`
      SELECT original_url FROM email_links WHERE id = ?
    `).bind(linkId).first() as any;

    if (!link) {
      return c.text("Link not found", 404);
    }

    // Record click
    await db.prepare(`
      INSERT INTO email_link_clicks (
        link_id,
        campaign_recipient_id,
        clicked_at,
        created_at
      ) VALUES (?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
    `).bind(linkId, recipientId).run();

    // Update recipient record
    await db.prepare(`
      UPDATE campaign_recipients
      SET 
        clicked_at = COALESCE(clicked_at, CURRENT_TIMESTAMP),
        click_count = click_count + 1,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).bind(recipientId).run();

    // Update link stats
    await db.prepare(`
      UPDATE email_links
      SET 
        total_clicks = total_clicks + 1,
        unique_clicks = (
          SELECT COUNT(DISTINCT campaign_recipient_id)
          FROM email_link_clicks
          WHERE link_id = ?
        )
      WHERE id = ?
    `).bind(linkId, linkId).run();

    // Update campaign stats
    await db.prepare(`
      UPDATE campaigns
      SET 
        total_clicked = (
          SELECT COUNT(DISTINCT id)
          FROM campaign_recipients
          WHERE campaign_id = ? AND clicked_at IS NOT NULL
        )
      WHERE id = ?
    `).bind(campaignId, campaignId).run();

    // Redirect to original URL
    return c.redirect(link.original_url);
  } catch (error: any) {
    console.error("Error tracking click:", error);
    return c.text("Error", 500);
  }
});

// Get campaign analytics
app.get("/:id/analytics", async (c) => {
  try {
    const id = c.req.param("id");
    const db = c.env.DB;

    const campaign = await db.prepare("SELECT * FROM campaigns WHERE id = ?").bind(id).first() as any;

    if (!campaign) {
      return c.json({ error: "Campaign not found" }, 404);
    }

    // Calculate rates
    const openRate = campaign.total_recipients > 0
      ? ((campaign.total_opened || 0) / campaign.total_recipients * 100).toFixed(2)
      : "0.00";

    const clickRate = campaign.total_recipients > 0
      ? ((campaign.total_clicked || 0) / campaign.total_recipients * 100).toFixed(2)
      : "0.00";

    const clickToOpenRate = campaign.total_opened > 0
      ? ((campaign.total_clicked || 0) / campaign.total_opened * 100).toFixed(2)
      : "0.00";

    // Get timeline data (opens/clicks over time)
    const timeline = await db.prepare(`
      SELECT 
        DATE(opened_at) as date,
        COUNT(*) as opens
      FROM campaign_recipients
      WHERE campaign_id = ? AND opened_at IS NOT NULL
      GROUP BY DATE(opened_at)
      ORDER BY date
    `).bind(id).all();

    // Get top links
    const topLinks = await db.prepare(`
      SELECT 
        el.original_url,
        el.total_clicks,
        el.unique_clicks
      FROM email_links el
      WHERE el.campaign_id = ?
      ORDER BY el.total_clicks DESC
      LIMIT 10
    `).bind(id).all();

    return c.json({
      summary: {
        totalRecipients: campaign.total_recipients || 0,
        totalSent: campaign.total_sent || 0,
        totalDelivered: campaign.total_delivered || 0,
        totalOpened: campaign.total_opened || 0,
        totalClicked: campaign.total_clicked || 0,
        totalBounced: campaign.total_bounced || 0,
        totalUnsubscribed: campaign.total_unsubscribed || 0,
        openRate,
        clickRate,
        clickToOpenRate
      },
      timeline: timeline.results,
      topLinks: topLinks.results
    });
  } catch (error: any) {
    console.error("Error fetching analytics:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Create A/B test
app.post("/:id/ab-test", zValidator("json", CreateAbTestSchema), async (c) => {
  try {
    const data = c.req.valid("json");
    const db = c.env.DB;

    const result = await db.prepare(`
      INSERT INTO campaign_ab_tests (
        campaign_id,
        test_name,
        variant_a_subject,
        variant_a_content,
        variant_b_subject,
        variant_b_content,
        split_percentage,
        test_duration_hours,
        created_at,
        updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
    `).bind(
      data.campaignId,
      data.testName,
      data.variantASubject || null,
      data.variantAContent || null,
      data.variantBSubject || null,
      data.variantBContent || null,
      data.splitPercentage,
      data.testDurationHours
    ).run();

    return c.json({
      success: true,
      abTestId: result.meta.last_row_id
    }, 201);
  } catch (error: any) {
    console.error("Error creating A/B test:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Delete campaign
app.delete("/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const db = c.env.DB;

    // Only allow deletion of draft campaigns
    const campaign = await db.prepare("SELECT status FROM campaigns WHERE id = ?").bind(id).first() as any;

    if (!campaign) {
      return c.json({ error: "Campaign not found" }, 404);
    }

    if (campaign.status !== 'draft') {
      return c.json({ error: "Can only delete draft campaigns" }, 400);
    }

    await db.prepare("DELETE FROM campaigns WHERE id = ?").bind(id).run();

    return c.json({ success: true });
  } catch (error: any) {
    console.error("Error deleting campaign:", error);
    return c.json({ error: error.message }, 500);
  }
});

export default app;
