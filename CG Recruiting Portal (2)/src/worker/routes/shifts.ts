import { Hono } from "hono";
import { z } from "zod";

const app = new Hono<{ Bindings: Env }>();

const ShiftSchema = z.object({
  clientId: z.number(),
  caregiverId: z.number().optional(),
  startTime: z.string(),
  endTime: z.string(),
  status: z.enum(['scheduled', 'in_progress', 'completed', 'cancelled', 'no_show', 'available']).default('scheduled'),
  shiftType: z.enum(['regular', 'overnight', 'weekend', 'holiday']).default('regular'),
  tasks: z.string().optional(),
  notes: z.string().optional(),
  hourlyRate: z.number().optional(),
  isAvailableForPickup: z.boolean().default(false),
  offeredByCaregiverId: z.number().optional(),
});

// Get shifts
app.get("/shifts", async (c) => {
  try {
    const db = c.env.DB;
    const { caregiverId, clientId, status, startDate, endDate } = c.req.query();

    let query = `
      SELECT s.*, 
             c.first_name as client_first_name, c.last_name as client_last_name,
             ca.address_1 as client_address_1, ca.city as client_city, ca.state as client_state, ca.zip_code as client_zip,
             cg.first_name as caregiver_first_name, cg.last_name as caregiver_last_name
      FROM shifts s
      LEFT JOIN clients c ON s.client_id = c.id
      LEFT JOIN client_addresses ca ON c.id = ca.client_id AND ca.is_current = 1
      LEFT JOIN caregivers cg ON s.caregiver_id = cg.id
      WHERE 1=1
    `;
    const params: any[] = [];

    if (caregiverId) {
      query += " AND s.caregiver_id = ?";
      params.push(caregiverId);
    }

    if (clientId) {
      query += " AND s.client_id = ?";
      params.push(clientId);
    }

    if (status) {
      query += " AND s.status = ?";
      params.push(status);
    }

    if (startDate) {
      query += " AND s.start_time >= ?";
      params.push(startDate);
    }

    if (endDate) {
      query += " AND s.end_time <= ?";
      params.push(endDate);
    }

    query += " ORDER BY s.start_time ASC";

    const result = await db.prepare(query).bind(...params).all();
    
    return c.json({ shifts: result.results });
  } catch (error: any) {
    console.error("Error fetching shifts:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Get available shifts for pickup
app.get("/shifts/available", async (c) => {
  try {
    const db = c.env.DB;

    const result = await db.prepare(`
      SELECT s.*, 
             c.first_name as client_first_name, c.last_name as client_last_name,
             ca.address_1 as client_address_1, ca.city as client_city, ca.state as client_state, ca.zip_code as client_zip,
             cg.first_name as offered_by_first_name, cg.last_name as offered_by_last_name
      FROM shifts s
      LEFT JOIN clients c ON s.client_id = c.id
      LEFT JOIN client_addresses ca ON c.id = ca.client_id AND ca.is_current = 1
      LEFT JOIN caregivers cg ON s.offered_by_caregiver_id = cg.id
      WHERE s.is_available_for_pickup = 1
        AND s.start_time > datetime('now')
      ORDER BY s.start_time ASC
    `).all();
    
    return c.json({ shifts: result.results });
  } catch (error: any) {
    console.error("Error fetching available shifts:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Create shift
app.post("/shifts", async (c) => {
  try {
    const db = c.env.DB;
    const body = await c.req.json();
    const data = ShiftSchema.parse(body);

    const result = await db.prepare(`
      INSERT INTO shifts (
        client_id, caregiver_id, start_time, end_time, status, shift_type,
        tasks, notes, hourly_rate, is_available_for_pickup, offered_by_caregiver_id,
        created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))
    `).bind(
      data.clientId, data.caregiverId || null, data.startTime, data.endTime, data.status, data.shiftType,
      data.tasks || null, data.notes || null, data.hourlyRate || null, data.isAvailableForPickup ? 1 : 0, data.offeredByCaregiverId || null
    ).run();

    return c.json({ 
      id: result.meta.last_row_id,
      message: "Shift created successfully" 
    }, 201);
  } catch (error: any) {
    console.error("Error creating shift:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Update shift
app.put("/shifts/:id", async (c) => {
  try {
    const db = c.env.DB;
    const id = c.req.param("id");
    const body = await c.req.json();
    const data = ShiftSchema.partial().parse(body);

    const updates: string[] = [];
    const values: any[] = [];

    Object.entries(data).forEach(([key, value]) => {
      const snakeKey = key.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);
      if (key === 'isAvailableForPickup') {
        updates.push(`${snakeKey} = ?`);
        values.push(value ? 1 : 0);
      } else {
        updates.push(`${snakeKey} = ?`);
        values.push(value);
      }
    });

    if (updates.length === 0) {
      return c.json({ error: "No fields to update" }, 400);
    }

    updates.push("updated_at = datetime('now')");
    values.push(id);

    await db.prepare(`
      UPDATE shifts 
      SET ${updates.join(", ")}
      WHERE id = ?
    `).bind(...values).run();

    return c.json({ message: "Shift updated successfully" });
  } catch (error: any) {
    console.error("Error updating shift:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Offer shift for pickup
app.post("/shifts/:id/offer", async (c) => {
  try {
    const db = c.env.DB;
    const id = c.req.param("id");
    const { caregiverId } = await c.req.json();

    await db.prepare(`
      UPDATE shifts 
      SET is_available_for_pickup = 1, offered_by_caregiver_id = ?, updated_at = datetime('now')
      WHERE id = ?
    `).bind(caregiverId, id).run();

    return c.json({ message: "Shift offered for pickup successfully" });
  } catch (error: any) {
    console.error("Error offering shift:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Pick up available shift
app.post("/shifts/:id/pickup", async (c) => {
  try {
    const db = c.env.DB;
    const id = c.req.param("id");
    const { caregiverId } = await c.req.json();

    await db.prepare(`
      UPDATE shifts 
      SET caregiver_id = ?, is_available_for_pickup = 0, status = 'scheduled', updated_at = datetime('now')
      WHERE id = ? AND is_available_for_pickup = 1
    `).bind(caregiverId, id).run();

    return c.json({ message: "Shift picked up successfully" });
  } catch (error: any) {
    console.error("Error picking up shift:", error);
    return c.json({ error: error.message }, 500);
  }
});

export default app;
