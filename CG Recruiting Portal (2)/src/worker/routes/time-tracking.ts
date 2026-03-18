import { Hono } from "hono";
import { z } from "zod";

const app = new Hono<{ Bindings: Env }>();

const ClockInSchema = z.object({
  shiftId: z.number(),
  caregiverId: z.number(),
  latitude: z.number(),
  longitude: z.number(),
  deviceInfo: z.string().optional(),
});

const ClockOutSchema = z.object({
  timeEntryId: z.number(),
  latitude: z.number(),
  longitude: z.number(),
  mileage: z.number().optional(),
  notes: z.string().optional(),
});

// Helper function to calculate distance between two coordinates (Haversine formula)
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371000; // Earth's radius in meters
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

// Clock in
app.post("/time-tracking/clock-in", async (c) => {
  try {
    const db = c.env.DB;
    const body = await c.req.json();
    const data = ClockInSchema.parse(body);

    // Get shift and client info
    const shift = await db.prepare(`
      SELECT s.*, c.latitude as client_lat, c.longitude as client_lon, c.geofence_radius
      FROM shifts s
      JOIN clients c ON s.client_id = c.id
      WHERE s.id = ?
    `).bind(data.shiftId).first();

    if (!shift) {
      return c.json({ error: "Shift not found" }, 404);
    }

    // Verify caregiver is assigned to this shift
    if (shift.caregiver_id !== data.caregiverId) {
      return c.json({ error: "You are not assigned to this shift" }, 403);
    }

    // Check if already clocked in
    const existing = await db.prepare(`
      SELECT id FROM time_entries 
      WHERE shift_id = ? AND caregiver_id = ? AND clock_out_time IS NULL
    `).bind(data.shiftId, data.caregiverId).first();

    if (existing) {
      return c.json({ error: "Already clocked in" }, 400);
    }

    // Calculate distance from client location
    const distance = calculateDistance(
      data.latitude, 
      data.longitude,
      Number(shift.client_lat),
      Number(shift.client_lon)
    );

    const isWithinGeofence = distance <= Number(shift.geofence_radius);

    // Create time entry
    const result = await db.prepare(`
      INSERT INTO time_entries (
        shift_id, caregiver_id, clock_in_time, clock_in_latitude, clock_in_longitude,
        is_clock_in_within_geofence, distance_from_location_meters, device_info,
        created_at, updated_at
      ) VALUES (?, ?, datetime('now'), ?, ?, ?, ?, ?, datetime('now'), datetime('now'))
    `).bind(
      data.shiftId, data.caregiverId, data.latitude, data.longitude,
      isWithinGeofence ? 1 : 0, distance, data.deviceInfo || null
    ).run();

    // Update shift status
    await db.prepare(`
      UPDATE shifts SET status = 'in_progress', updated_at = datetime('now')
      WHERE id = ?
    `).bind(data.shiftId).run();

    return c.json({ 
      id: result.meta.last_row_id,
      message: "Clocked in successfully",
      isWithinGeofence,
      distance,
      warning: !isWithinGeofence ? "You are outside the geofenced area" : null
    }, 201);
  } catch (error: any) {
    console.error("Error clocking in:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Clock out
app.post("/time-tracking/clock-out", async (c) => {
  try {
    const db = c.env.DB;
    const body = await c.req.json();
    const data = ClockOutSchema.parse(body);

    // Get time entry and associated shift/client
    const entry = await db.prepare(`
      SELECT te.*, s.client_id, c.latitude as client_lat, c.longitude as client_lon, c.geofence_radius
      FROM time_entries te
      JOIN shifts s ON te.shift_id = s.id
      JOIN clients c ON s.client_id = c.id
      WHERE te.id = ?
    `).bind(data.timeEntryId).first();

    if (!entry) {
      return c.json({ error: "Time entry not found" }, 404);
    }

    if (entry.clock_out_time) {
      return c.json({ error: "Already clocked out" }, 400);
    }

    // Calculate distance from client location
    const distance = calculateDistance(
      data.latitude,
      data.longitude,
      Number(entry.client_lat),
      Number(entry.client_lon)
    );

    const isWithinGeofence = distance <= Number(entry.geofence_radius);

    // Update time entry
    await db.prepare(`
      UPDATE time_entries 
      SET clock_out_time = datetime('now'),
          clock_out_latitude = ?,
          clock_out_longitude = ?,
          is_clock_out_within_geofence = ?,
          mileage = ?,
          notes = ?,
          updated_at = datetime('now')
      WHERE id = ?
    `).bind(
      data.latitude, data.longitude, isWithinGeofence ? 1 : 0,
      data.mileage || null, data.notes || null, data.timeEntryId
    ).run();

    // Update shift status
    await db.prepare(`
      UPDATE shifts SET status = 'completed', updated_at = datetime('now')
      WHERE id = ?
    `).bind(entry.shift_id).run();

    return c.json({ 
      message: "Clocked out successfully",
      isWithinGeofence,
      distance,
      warning: !isWithinGeofence ? "You are outside the geofenced area" : null
    });
  } catch (error: any) {
    console.error("Error clocking out:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Get time entries
app.get("/time-tracking/entries", async (c) => {
  try {
    const db = c.env.DB;
    const { caregiverId, shiftId, startDate, endDate } = c.req.query();

    let query = `
      SELECT te.*, 
             s.start_time as shift_start, s.end_time as shift_end,
             c.first_name as client_first_name, c.last_name as client_last_name,
             cg.first_name as caregiver_first_name, cg.last_name as caregiver_last_name
      FROM time_entries te
      JOIN shifts s ON te.shift_id = s.id
      JOIN clients c ON s.client_id = c.id
      JOIN caregivers cg ON te.caregiver_id = cg.id
      WHERE 1=1
    `;
    const params: any[] = [];

    if (caregiverId) {
      query += " AND te.caregiver_id = ?";
      params.push(caregiverId);
    }

    if (shiftId) {
      query += " AND te.shift_id = ?";
      params.push(shiftId);
    }

    if (startDate) {
      query += " AND te.clock_in_time >= ?";
      params.push(startDate);
    }

    if (endDate) {
      query += " AND te.clock_in_time <= ?";
      params.push(endDate);
    }

    query += " ORDER BY te.clock_in_time DESC";

    const result = await db.prepare(query).bind(...params).all();
    
    return c.json({ entries: result.results });
  } catch (error: any) {
    console.error("Error fetching time entries:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Get active clock-in for caregiver
app.get("/time-tracking/active/:caregiverId", async (c) => {
  try {
    const db = c.env.DB;
    const caregiverId = c.req.param("caregiverId");

    const entry = await db.prepare(`
      SELECT te.*, 
             s.start_time as shift_start, s.end_time as shift_end,
             c.first_name as client_first_name, c.last_name as client_last_name, c.address as client_address
      FROM time_entries te
      JOIN shifts s ON te.shift_id = s.id
      JOIN clients c ON s.client_id = c.id
      WHERE te.caregiver_id = ? AND te.clock_out_time IS NULL
      ORDER BY te.clock_in_time DESC
      LIMIT 1
    `).bind(caregiverId).first();

    return c.json({ entry: entry || null });
  } catch (error: any) {
    console.error("Error fetching active entry:", error);
    return c.json({ error: error.message }, 500);
  }
});

export default app;
