import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";

const app = new Hono<{ Bindings: Env }>();

const OfferLetterSchema = z.object({
  applicationId: z.number(),
  position: z.string(),
  hourlyRate: z.string(),
  hoursPerWeek: z.string().optional(),
  startDate: z.string(),
  benefits: z.string().optional(),
  conditions: z.string().optional(),
  expiresAt: z.string().optional()
});

// Get offer letters
app.get("/offer-letters", async (c) => {
  try {
    const db = c.env.DB;
    const status = c.req.query("status");
    
    let query = `
      SELECT 
        o.id,
        o.application_id,
        o.position,
        o.hourly_rate,
        o.hours_per_week,
        o.start_date,
        o.benefits,
        o.conditions,
        o.status,
        o.sent_at,
        o.accepted_at,
        o.declined_at,
        o.decline_reason,
        o.expires_at,
        o.pdf_url,
        o.created_at,
        a.first_name,
        a.last_name,
        a.email,
        a.phone
      FROM offer_letters o
      LEFT JOIN employment_applications a ON o.application_id = a.id
    `;

    if (status) {
      query += ` WHERE o.status = ?`;
    }

    query += ` ORDER BY o.created_at DESC`;

    const stmt = status 
      ? db.prepare(query).bind(status)
      : db.prepare(query);

    const offers = await stmt.all();

    return c.json({
      offers: offers.results.map((offer: any) => ({
        id: offer.id,
        applicationId: offer.application_id,
        candidateName: `${offer.first_name} ${offer.last_name}`,
        candidateEmail: offer.email,
        candidatePhone: offer.phone,
        position: offer.position,
        hourlyRate: offer.hourly_rate,
        hoursPerWeek: offer.hours_per_week,
        startDate: offer.start_date,
        benefits: offer.benefits,
        conditions: offer.conditions,
        status: offer.status,
        sentAt: offer.sent_at,
        acceptedAt: offer.accepted_at,
        declinedAt: offer.declined_at,
        declineReason: offer.decline_reason,
        expiresAt: offer.expires_at,
        pdfUrl: offer.pdf_url,
        createdAt: offer.created_at
      }))
    });
  } catch (error: any) {
    console.error("Error fetching offer letters:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Create offer letter
app.post("/offer-letters", zValidator("json", OfferLetterSchema), async (c) => {
  try {
    const data = c.req.valid("json");
    const db = c.env.DB;

    const result = await db.prepare(`
      INSERT INTO offer_letters (
        application_id,
        position,
        hourly_rate,
        hours_per_week,
        start_date,
        benefits,
        conditions,
        status,
        expires_at,
        created_at,
        updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, 'draft', ?, datetime('now'), datetime('now'))
    `).bind(
      data.applicationId,
      data.position,
      data.hourlyRate,
      data.hoursPerWeek || null,
      data.startDate,
      data.benefits || null,
      data.conditions || null,
      data.expiresAt || null
    ).run();

    // Log activity
    await db.prepare(`
      INSERT INTO activity_log (application_id, action, notes, created_at)
      VALUES (?, 'offer_letter_created', ?, datetime('now'))
    `).bind(
      data.applicationId,
      `Offer created: ${data.position} at $${data.hourlyRate}/hr`
    ).run();

    return c.json({ 
      success: true, 
      offerId: result.meta.last_row_id 
    }, 201);
  } catch (error: any) {
    console.error("Error creating offer letter:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Send offer letter
app.post("/offer-letters/:id/send", async (c) => {
  try {
    const id = c.req.param("id");
    const db = c.env.DB;

    await db.prepare(`
      UPDATE offer_letters 
      SET status = 'sent', sent_at = datetime('now'), updated_at = datetime('now')
      WHERE id = ?
    `).bind(id).run();

    // Get offer info
    const offer = await db.prepare(
      "SELECT application_id, position FROM offer_letters WHERE id = ?"
    ).bind(id).first();

    if (offer) {
      await db.prepare(`
        INSERT INTO activity_log (application_id, action, notes, created_at)
        VALUES (?, 'offer_letter_sent', ?, datetime('now'))
      `).bind(
        offer.application_id,
        `Offer letter sent for ${offer.position}`
      ).run();
    }

    return c.json({ success: true });
  } catch (error: any) {
    console.error("Error sending offer letter:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Accept/Decline offer
app.put("/offer-letters/:id/respond", zValidator("json", z.object({ 
  action: z.enum(['accept', 'decline']),
  declineReason: z.string().optional()
})), async (c) => {
  try {
    const id = c.req.param("id");
    const { action, declineReason } = c.req.valid("json");
    const db = c.env.DB;

    if (action === 'accept') {
      await db.prepare(`
        UPDATE offer_letters 
        SET status = 'accepted', accepted_at = datetime('now'), updated_at = datetime('now')
        WHERE id = ?
      `).bind(id).run();

      // Get offer info
      const offer = await db.prepare(
        "SELECT application_id FROM offer_letters WHERE id = ?"
      ).bind(id).first();

      if (offer) {
        // Update application status
        await db.prepare(`
          UPDATE employment_applications 
          SET status = 'hired', updated_at = datetime('now')
          WHERE id = ?
        `).bind(offer.application_id).run();

        await db.prepare(`
          INSERT INTO activity_log (application_id, action, notes, created_at)
          VALUES (?, 'offer_accepted', 'Candidate accepted job offer', datetime('now'))
        `).bind(offer.application_id).run();
      }
    } else {
      await db.prepare(`
        UPDATE offer_letters 
        SET status = 'declined', declined_at = datetime('now'), decline_reason = ?, updated_at = datetime('now')
        WHERE id = ?
      `).bind(declineReason || null, id).run();

      const offer = await db.prepare(
        "SELECT application_id FROM offer_letters WHERE id = ?"
      ).bind(id).first();

      if (offer) {
        await db.prepare(`
          INSERT INTO activity_log (application_id, action, notes, created_at)
          VALUES (?, 'offer_declined', ?, datetime('now'))
        `).bind(
          offer.application_id,
          declineReason || 'Candidate declined offer'
        ).run();
      }
    }

    return c.json({ success: true });
  } catch (error: any) {
    console.error("Error responding to offer:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Get offer letters for application
app.get("/applications/:applicationId/offer-letters", async (c) => {
  try {
    const applicationId = c.req.param("applicationId");
    const db = c.env.DB;

    const offers = await db.prepare(`
      SELECT 
        id,
        position,
        hourly_rate,
        hours_per_week,
        start_date,
        benefits,
        conditions,
        status,
        sent_at,
        accepted_at,
        declined_at,
        decline_reason,
        expires_at,
        pdf_url,
        created_at
      FROM offer_letters
      WHERE application_id = ?
      ORDER BY created_at DESC
    `).bind(applicationId).all();

    return c.json({
      offers: offers.results.map((offer: any) => ({
        id: offer.id,
        position: offer.position,
        hourlyRate: offer.hourly_rate,
        hoursPerWeek: offer.hours_per_week,
        startDate: offer.start_date,
        benefits: offer.benefits,
        conditions: offer.conditions,
        status: offer.status,
        sentAt: offer.sent_at,
        acceptedAt: offer.accepted_at,
        declinedAt: offer.declined_at,
        declineReason: offer.decline_reason,
        expiresAt: offer.expires_at,
        pdfUrl: offer.pdf_url,
        createdAt: offer.created_at
      }))
    });
  } catch (error: any) {
    console.error("Error fetching offer letters:", error);
    return c.json({ error: error.message }, 500);
  }
});

export default app;
