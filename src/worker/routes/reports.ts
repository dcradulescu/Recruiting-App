import { Hono } from "hono";

const app = new Hono<{ Bindings: Env }>();

// Generate report data
app.post("/reports/generate", async (c) => {
  try {
    const db = c.env.DB;
    const { reportType, filters, sortBy } = await c.req.json();

    let query = "";
    let params: any[] = [];

    switch (reportType) {
      case "shift_summary":
        query = `
          SELECT 
            s.id,
            s.start_time,
            s.end_time,
            s.status,
            s.shift_type,
            s.hourly_rate,
            s.paid_hours_override,
            s.billed_hours_override,
            s.travel_miles,
            s.errand_miles,
            cl.first_name as client_first_name,
            cl.last_name as client_last_name,
            cg.first_name as caregiver_first_name,
            cg.last_name as caregiver_last_name,
            cg.employee_id,
            te.clock_in_time,
            te.clock_out_time
          FROM shifts s
          LEFT JOIN clients cl ON s.client_id = cl.id
          LEFT JOIN caregivers cg ON s.caregiver_id = cg.id
          LEFT JOIN time_entries te ON s.id = te.shift_id
          WHERE 1=1
        `;
        
        if (filters.startDate) {
          query += " AND s.start_time >= ?";
          params.push(filters.startDate);
        }
        if (filters.endDate) {
          query += " AND s.end_time <= ?";
          params.push(filters.endDate);
        }
        if (filters.caregiverId) {
          query += " AND s.caregiver_id = ?";
          params.push(filters.caregiverId);
        }
        if (filters.clientId) {
          query += " AND s.client_id = ?";
          params.push(filters.clientId);
        }
        if (filters.status) {
          query += " AND s.status = ?";
          params.push(filters.status);
        }
        break;

      case "caregiver_hours":
        query = `
          SELECT 
            cg.id,
            cg.first_name,
            cg.last_name,
            cg.employee_id,
            COUNT(s.id) as total_shifts,
            SUM(
              CASE 
                WHEN s.paid_hours_override IS NOT NULL THEN s.paid_hours_override
                WHEN te.clock_out_time IS NOT NULL THEN 
                  (JULIANDAY(te.clock_out_time) - JULIANDAY(te.clock_in_time)) * 24
                ELSE 
                  (JULIANDAY(s.end_time) - JULIANDAY(s.start_time)) * 24
              END
            ) as total_hours,
            SUM(CASE WHEN s.is_overtime = 1 THEN 1 ELSE 0 END) as overtime_shifts,
            SUM(s.travel_miles) as total_travel_miles,
            SUM(s.errand_miles) as total_errand_miles
          FROM caregivers cg
          LEFT JOIN shifts s ON cg.id = s.caregiver_id
          LEFT JOIN time_entries te ON s.id = te.shift_id
          WHERE s.status = 'completed'
        `;
        
        if (filters.startDate) {
          query += " AND s.start_time >= ?";
          params.push(filters.startDate);
        }
        if (filters.endDate) {
          query += " AND s.end_time <= ?";
          params.push(filters.endDate);
        }
        
        query += " GROUP BY cg.id, cg.first_name, cg.last_name, cg.employee_id";
        break;

      case "client_billing":
        query = `
          SELECT 
            cl.id,
            cl.first_name,
            cl.last_name,
            COUNT(s.id) as total_shifts,
            SUM(
              CASE 
                WHEN s.billed_hours_override IS NOT NULL THEN s.billed_hours_override
                ELSE (JULIANDAY(s.end_time) - JULIANDAY(s.start_time)) * 24
              END
            ) as total_billed_hours,
            SUM(
              CASE 
                WHEN s.bill_rate_override IS NOT NULL THEN 
                  s.bill_rate_override * (JULIANDAY(s.end_time) - JULIANDAY(s.start_time)) * 24
                ELSE 
                  s.hourly_rate * 1.5 * (JULIANDAY(s.end_time) - JULIANDAY(s.start_time)) * 24
              END
            ) as total_amount
          FROM clients cl
          LEFT JOIN shifts s ON cl.id = s.client_id
          WHERE s.status = 'completed'
        `;
        
        if (filters.startDate) {
          query += " AND s.start_time >= ?";
          params.push(filters.startDate);
        }
        if (filters.endDate) {
          query += " AND s.end_time <= ?";
          params.push(filters.endDate);
        }
        
        query += " GROUP BY cl.id, cl.first_name, cl.last_name";
        break;

      case "payroll_summary":
        query = `
          SELECT 
            pe.id,
            pe.export_type,
            pe.export_format,
            pe.start_date,
            pe.end_date,
            pe.total_shifts,
            pe.total_hours,
            pe.total_pay,
            pe.status,
            pe.created_at
          FROM payroll_exports pe
          WHERE 1=1
        `;
        
        if (filters.startDate) {
          query += " AND pe.start_date >= ?";
          params.push(filters.startDate);
        }
        if (filters.endDate) {
          query += " AND pe.end_date <= ?";
          params.push(filters.endDate);
        }
        break;

      default:
        return c.json({ error: "Invalid report type" }, 400);
    }

    if (sortBy) {
      query += ` ORDER BY ${sortBy}`;
    }

    const result = await db.prepare(query).bind(...params).all();
    
    return c.json({ 
      reportType,
      data: result.results,
      rowCount: result.results.length
    });
  } catch (error: any) {
    console.error("Error generating report:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Save report configuration
app.post("/reports/save", async (c) => {
  try {
    const db = c.env.DB;
    const { reportName, reportType, filters, columns, sortBy } = await c.req.json();

    const result = await db.prepare(`
      INSERT INTO reports (
        report_name, report_type, filters, columns, sort_by, is_saved
      ) VALUES (?, ?, ?, ?, ?, 1)
    `).bind(
      reportName,
      reportType,
      JSON.stringify(filters),
      JSON.stringify(columns),
      sortBy || null
    ).run();

    return c.json({ 
      id: result.meta.last_row_id,
      message: "Report saved successfully" 
    }, 201);
  } catch (error: any) {
    console.error("Error saving report:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Get saved reports
app.get("/reports/saved", async (c) => {
  try {
    const db = c.env.DB;
    const result = await db.prepare(`
      SELECT * FROM reports WHERE is_saved = 1 ORDER BY created_at DESC
    `).all();
    
    return c.json({ reports: result.results });
  } catch (error: any) {
    console.error("Error fetching saved reports:", error);
    return c.json({ error: error.message }, 500);
  }
});

export default app;
