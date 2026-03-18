import { Hono } from "hono";
import { JSONStorage } from "../utils/json-storage";

const app = new Hono<{ Bindings: Env }>();

// ============================================================================
// GET /api/leads - List all leads
// ============================================================================
app.get("/leads", async (c) => {
  try {
    const { status, source, limit = "100", offset = "0" } = c.req.query();
    const storage = new JSONStorage(c.env.R2_BUCKET);
    
    let leads = await storage.query<any>("leads", (record) => {
      if (status && record.status !== status) return false;
      if (source && record.source !== source) return false;
      return true;
    });
    
    // Sort by created date descending
    leads = leads.sort((a: any, b: any) => 
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
    
    // Apply pagination
    const offsetNum = parseInt(offset);
    const limitNum = parseInt(limit);
    const paginatedLeads = leads.slice(offsetNum, offsetNum + limitNum);
    
    return c.json({ 
      leads: paginatedLeads, 
      total: leads.length,
      hasMore: offsetNum + limitNum < leads.length
    });
  } catch (error: any) {
    console.error("Error fetching leads:", error);
    return c.json({ error: error.message }, 500);
  }
});

// ============================================================================
// GET /api/leads/:id - Get single lead
// ============================================================================
app.get("/leads/:id", async (c) => {
  try {
    const id = parseInt(c.req.param("id"));
    const storage = new JSONStorage(c.env.R2_BUCKET);
    
    const lead = await storage.getById("leads", id);
    
    if (!lead) {
      return c.json({ error: "Lead not found" }, 404);
    }
    
    // Get email history for this lead
    const emails = await storage.query("lead_emails", (r: any) => r.lead_id === id);
    
    return c.json({ 
      lead,
      emails: emails.sort((a: any, b: any) => 
        new Date(b.sent_at).getTime() - new Date(a.sent_at).getTime()
      )
    });
  } catch (error: any) {
    console.error("Error fetching lead:", error);
    return c.json({ error: error.message }, 500);
  }
});

// ============================================================================
// POST /api/leads - Create new lead
// ============================================================================
app.post("/leads", async (c) => {
  try {
    const body = await c.req.json();
    const storage = new JSONStorage(c.env.R2_BUCKET);
    
    // Check if lead with this email already exists
    const existingLeads = await storage.query("leads", (r: any) => 
      r.email.toLowerCase() === body.email.toLowerCase()
    );
    
    if (existingLeads.length > 0) {
      return c.json({ 
        error: "Lead with this email already exists",
        leadId: existingLeads[0].id
      }, 409);
    }
    
    const lead = await storage.create("leads", {
      first_name: body.firstName || null,
      last_name: body.lastName || null,
      email: body.email,
      phone: body.phone || null,
      source: body.source || 'manual', // job_board, referral, website, manual, scraped
      source_url: body.sourceUrl || null,
      status: 'new', // new, contacted, interested, applied, rejected, unsubscribed
      tags: body.tags || [],
      notes: body.notes || null,
      scraped_data: body.scrapedData || null,
      last_contacted_at: null,
      drip_campaign_status: 'not_started', // not_started, active, completed, paused
      drip_campaign_step: 0,
      unsubscribed: false
    });
    
    return c.json({ 
      success: true,
      lead,
      message: "Lead created successfully" 
    }, 201);
  } catch (error: any) {
    console.error("Error creating lead:", error);
    return c.json({ error: error.message }, 500);
  }
});

// ============================================================================
// PUT /api/leads/:id - Update lead
// ============================================================================
app.put("/leads/:id", async (c) => {
  try {
    const id = parseInt(c.req.param("id"));
    const body = await c.req.json();
    const storage = new JSONStorage(c.env.R2_BUCKET);
    
    const lead = await storage.update("leads", id, {
      first_name: body.firstName,
      last_name: body.lastName,
      email: body.email,
      phone: body.phone,
      status: body.status,
      tags: body.tags,
      notes: body.notes,
      drip_campaign_status: body.dripCampaignStatus,
      unsubscribed: body.unsubscribed
    });
    
    if (!lead) {
      return c.json({ error: "Lead not found" }, 404);
    }
    
    return c.json({ 
      success: true,
      lead,
      message: "Lead updated successfully" 
    });
  } catch (error: any) {
    console.error("Error updating lead:", error);
    return c.json({ error: error.message }, 500);
  }
});

// ============================================================================
// DELETE /api/leads/:id - Delete lead
// ============================================================================
app.delete("/leads/:id", async (c) => {
  try {
    const id = parseInt(c.req.param("id"));
    const storage = new JSONStorage(c.env.R2_BUCKET);
    
    const success = await storage.delete("leads", id);
    
    if (!success) {
      return c.json({ error: "Lead not found" }, 404);
    }
    
    return c.json({ 
      success: true,
      message: "Lead deleted successfully" 
    });
  } catch (error: any) {
    console.error("Error deleting lead:", error);
    return c.json({ error: error.message }, 500);
  }
});

// ============================================================================
// POST /api/leads/:id/unsubscribe - Unsubscribe lead from emails
// ============================================================================
app.post("/leads/:id/unsubscribe", async (c) => {
  try {
    const id = parseInt(c.req.param("id"));
    const storage = new JSONStorage(c.env.R2_BUCKET);
    
    const lead = await storage.update("leads", id, {
      unsubscribed: true,
      drip_campaign_status: 'paused'
    });
    
    if (!lead) {
      return c.json({ error: "Lead not found" }, 404);
    }
    
    return c.json({ 
      success: true,
      message: "Lead unsubscribed successfully" 
    });
  } catch (error: any) {
    console.error("Error unsubscribing lead:", error);
    return c.json({ error: error.message }, 500);
  }
});

// ============================================================================
// POST /api/leads/:id/note - Add note to lead
// ============================================================================
app.post("/leads/:id/note", async (c) => {
  try {
    const id = parseInt(c.req.param("id"));
    const { note } = await c.req.json();
    const storage = new JSONStorage(c.env.R2_BUCKET);
    
    const lead = await storage.getById("leads", id);
    
    if (!lead) {
      return c.json({ error: "Lead not found" }, 404);
    }
    
    const existingNotes = lead.notes || '';
    const timestamp = new Date().toISOString();
    const newNote = `[${timestamp}] ${note}`;
    const updatedNotes = existingNotes ? `${existingNotes}\n\n${newNote}` : newNote;
    
    await storage.update("leads", id, {
      notes: updatedNotes
    });
    
    return c.json({ 
      success: true,
      message: "Note added successfully" 
    });
  } catch (error: any) {
    console.error("Error adding note:", error);
    return c.json({ error: error.message }, 500);
  }
});

// ============================================================================
// POST /api/leads/bulk-import - Import leads from CSV/JSON
// ============================================================================
app.post("/leads/bulk-import", async (c) => {
  try {
    const { leads, source } = await c.req.json();
    const storage = new JSONStorage(c.env.R2_BUCKET);
    
    const results = {
      created: 0,
      skipped: 0,
      errors: [] as string[]
    };
    
    for (const leadData of leads) {
      try {
        // Check if lead already exists
        const existing = await storage.query("leads", (r: any) => 
          r.email.toLowerCase() === leadData.email.toLowerCase()
        );
        
        if (existing.length > 0) {
          results.skipped++;
          continue;
        }
        
        await storage.create("leads", {
          first_name: leadData.firstName || null,
          last_name: leadData.lastName || null,
          email: leadData.email,
          phone: leadData.phone || null,
          source: source || 'bulk_import',
          source_url: leadData.sourceUrl || null,
          status: 'new',
          tags: leadData.tags || [],
          notes: leadData.notes || null,
          scraped_data: leadData.scrapedData || null,
          last_contacted_at: null,
          drip_campaign_status: 'not_started',
          drip_campaign_step: 0,
          unsubscribed: false
        });
        
        results.created++;
      } catch (error: any) {
        results.errors.push(`${leadData.email}: ${error.message}`);
      }
    }
    
    return c.json({ 
      success: true,
      results,
      message: `Import complete: ${results.created} created, ${results.skipped} skipped` 
    });
  } catch (error: any) {
    console.error("Error bulk importing leads:", error);
    return c.json({ error: error.message }, 500);
  }
});

export default app;
