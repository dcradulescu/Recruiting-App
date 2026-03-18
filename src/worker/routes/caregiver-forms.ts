import { Hono } from "hono";
import { z } from "zod";

const app = new Hono<{ Bindings: Env }>();

const IncidentReportSchema = z.object({
  caregiverId: z.number(),
  clientId: z.number(),
  shiftId: z.number().optional(),
  incidentDate: z.string(),
  incidentType: z.enum(['fall', 'medication_error', 'injury', 'behavioral', 'equipment_failure', 'other']),
  severity: z.enum(['minor', 'moderate', 'serious', 'critical']),
  description: z.string(),
  actionTaken: z.string(),
  witnessName: z.string().optional(),
  witnessContact: z.string().optional(),
  emergencyServicesContacted: z.boolean().default(false),
  familyNotified: z.boolean().default(false),
  supervisorNotified: z.boolean().default(false),
});

const TimeOffRequestSchema = z.object({
  caregiverId: z.number(),
  requestType: z.enum(['vacation', 'sick', 'personal', 'emergency', 'other']),
  startDate: z.string(),
  endDate: z.string(),
  reason: z.string(),
  isPaid: z.boolean().default(false),
  status: z.enum(['pending', 'approved', 'denied']).default('pending'),
});

// Incident Reports
app.post("/forms/incident-reports", async (c) => {
  try {
    const db = c.env.DB;
    const body = await c.req.json();
    const data = IncidentReportSchema.parse(body);

    const result = await db.prepare(`
      INSERT INTO incident_reports (
        caregiver_id, client_id, shift_id, incident_date, incident_type, severity,
        description, action_taken, witness_name, witness_contact,
        emergency_services_contacted, family_notified, supervisor_notified,
        created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))
    `).bind(
      data.caregiverId, data.clientId, data.shiftId || null, data.incidentDate, data.incidentType, data.severity,
      data.description, data.actionTaken, data.witnessName || null, data.witnessContact || null,
      data.emergencyServicesContacted ? 1 : 0, data.familyNotified ? 1 : 0, data.supervisorNotified ? 1 : 0
    ).run();

    return c.json({ 
      id: result.meta.last_row_id,
      message: "Incident report submitted successfully" 
    }, 201);
  } catch (error: any) {
    console.error("Error creating incident report:", error);
    return c.json({ error: error.message }, 500);
  }
});

app.get("/forms/incident-reports", async (c) => {
  try {
    const db = c.env.DB;
    const { caregiverId, clientId } = c.req.query();

    let query = `
      SELECT ir.*, 
             cg.first_name as caregiver_first_name, cg.last_name as caregiver_last_name,
             c.first_name as client_first_name, c.last_name as client_last_name
      FROM incident_reports ir
      JOIN caregivers cg ON ir.caregiver_id = cg.id
      JOIN clients c ON ir.client_id = c.id
      WHERE 1=1
    `;
    const params: any[] = [];

    if (caregiverId) {
      query += " AND ir.caregiver_id = ?";
      params.push(caregiverId);
    }

    if (clientId) {
      query += " AND ir.client_id = ?";
      params.push(clientId);
    }

    query += " ORDER BY ir.incident_date DESC, ir.created_at DESC";

    const result = await db.prepare(query).bind(...params).all();
    
    return c.json({ reports: result.results });
  } catch (error: any) {
    console.error("Error fetching incident reports:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Time Off Requests
app.post("/forms/time-off-requests", async (c) => {
  try {
    const db = c.env.DB;
    const body = await c.req.json();
    const data = TimeOffRequestSchema.parse(body);

    const result = await db.prepare(`
      INSERT INTO time_off_requests (
        caregiver_id, request_type, start_date, end_date, reason, is_paid, status,
        created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))
    `).bind(
      data.caregiverId, data.requestType, data.startDate, data.endDate, 
      data.reason, data.isPaid ? 1 : 0, data.status
    ).run();

    return c.json({ 
      id: result.meta.last_row_id,
      message: "Time off request submitted successfully" 
    }, 201);
  } catch (error: any) {
    console.error("Error creating time off request:", error);
    return c.json({ error: error.message }, 500);
  }
});

app.get("/forms/time-off-requests", async (c) => {
  try {
    const db = c.env.DB;
    const { caregiverId, status } = c.req.query();

    let query = `
      SELECT tor.*, 
             cg.first_name as caregiver_first_name, cg.last_name as caregiver_last_name
      FROM time_off_requests tor
      JOIN caregivers cg ON tor.caregiver_id = cg.id
      WHERE 1=1
    `;
    const params: any[] = [];

    if (caregiverId) {
      query += " AND tor.caregiver_id = ?";
      params.push(caregiverId);
    }

    if (status) {
      query += " AND tor.status = ?";
      params.push(status);
    }

    query += " ORDER BY tor.start_date DESC";

    const result = await db.prepare(query).bind(...params).all();
    
    return c.json({ requests: result.results });
  } catch (error: any) {
    console.error("Error fetching time off requests:", error);
    return c.json({ error: error.message }, 500);
  }
});

app.put("/forms/time-off-requests/:id", async (c) => {
  try {
    const db = c.env.DB;
    const id = c.req.param("id");
    const { status, reviewedBy, reviewNotes } = await c.req.json();

    await db.prepare(`
      UPDATE time_off_requests 
      SET status = ?, reviewed_by = ?, review_notes = ?, reviewed_at = datetime('now'), updated_at = datetime('now')
      WHERE id = ?
    `).bind(status, reviewedBy || null, reviewNotes || null, id).run();

    return c.json({ message: "Time off request updated successfully" });
  } catch (error: any) {
    console.error("Error updating time off request:", error);
    return c.json({ error: error.message }, 500);
  }
});

export default app;
