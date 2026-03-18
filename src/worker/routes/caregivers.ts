import { Hono } from "hono";

const app = new Hono<{ Bindings: Env }>();

interface CaregiverRecord {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  cell_phone: string;
  status: string;
  employee_id?: string;
  hourly_rate?: number;
  created_at: string;
  updated_at: string;
}

interface CaregiverWithDetails extends CaregiverRecord {
  hire_date?: string;
  certifications?: string;
  skills?: string;
}

// Get all caregivers with optional date range and status filter
app.get("/", async (c) => {
  try {
    const db = c.env.DB;
    const { status, startDate, endDate } = c.req.query();

    let query = `
      SELECT 
        cg.*,
        ces.hire_date,
        GROUP_CONCAT(DISTINCT cc.certification_name) as certifications,
        GROUP_CONCAT(DISTINCT cs.skill_name) as skills
      FROM caregivers cg
      LEFT JOIN caregiver_employment_status ces ON cg.id = ces.caregiver_id
      LEFT JOIN caregiver_certifications cc ON cg.id = cc.caregiver_id AND cc.is_active = 1
      LEFT JOIN caregiver_skills cs ON cg.id = cs.caregiver_id
      WHERE 1=1
    `;

    const params: any[] = [];

    if (status && status !== 'all') {
      query += ` AND cg.status = ?`;
      params.push(status);
    }

    if (startDate) {
      query += ` AND DATE(cg.created_at) >= DATE(?)`;
      params.push(startDate);
    }

    if (endDate) {
      query += ` AND DATE(cg.created_at) <= DATE(?)`;
      params.push(endDate);
    }

    query += ` GROUP BY cg.id ORDER BY cg.created_at DESC`;

    const stmt = params.length > 0 ? db.prepare(query).bind(...params) : db.prepare(query);
    const result = await stmt.all<CaregiverWithDetails>();

    return c.json({ caregivers: result.results || [] });
  } catch (error: any) {
    console.error("Error fetching caregivers:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Get single caregiver with full details
app.get("/:id", async (c) => {
  try {
    const db = c.env.DB;
    const id = c.req.param("id");

    const caregiver = await db.prepare(`
      SELECT * FROM caregivers WHERE id = ?
    `).bind(id).first<CaregiverRecord>();

    if (!caregiver) {
      return c.json({ error: "Caregiver not found" }, 404);
    }

    // Get certifications
    const certifications = await db.prepare(`
      SELECT * FROM caregiver_certifications WHERE caregiver_id = ? ORDER BY is_active DESC, expiration_date DESC
    `).bind(id).all();

    // Get skills
    const skills = await db.prepare(`
      SELECT * FROM caregiver_skills WHERE caregiver_id = ? ORDER BY skill_category, skill_name
    `).bind(id).all();

    // Get employment history
    const employment = await db.prepare(`
      SELECT * FROM caregiver_employment_status WHERE caregiver_id = ? ORDER BY status_date DESC
    `).bind(id).all();

    return c.json({
      caregiver,
      certifications: certifications.results || [],
      skills: skills.results || [],
      employment: employment.results || []
    });
  } catch (error: any) {
    console.error("Error fetching caregiver:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Export caregivers to CSV
app.get("/export/csv", async (c) => {
  try {
    const db = c.env.DB;
    const { status, startDate, endDate } = c.req.query();

    let query = `
      SELECT 
        cg.id,
        cg.first_name,
        cg.last_name,
        cg.email,
        cg.cell_phone,
        cg.status,
        cg.employee_id,
        cg.hourly_rate,
        ces.hire_date,
        cg.created_at,
        GROUP_CONCAT(DISTINCT cc.certification_name) as certifications
      FROM caregivers cg
      LEFT JOIN caregiver_employment_status ces ON cg.id = ces.caregiver_id
      LEFT JOIN caregiver_certifications cc ON cg.id = cc.caregiver_id AND cc.is_active = 1
      WHERE 1=1
    `;

    const params: any[] = [];

    if (status && status !== 'all') {
      query += ` AND cg.status = ?`;
      params.push(status);
    }

    if (startDate) {
      query += ` AND DATE(cg.created_at) >= DATE(?)`;
      params.push(startDate);
    }

    if (endDate) {
      query += ` AND DATE(cg.created_at) <= DATE(?)`;
      params.push(endDate);
    }

    query += ` GROUP BY cg.id ORDER BY cg.created_at DESC`;

    const stmt = params.length > 0 ? db.prepare(query).bind(...params) : db.prepare(query);
    const result = await stmt.all();

    // Convert to CSV
    const headers = ['ID', 'First Name', 'Last Name', 'Email', 'Phone', 'Status', 'Employee ID', 'Hourly Rate', 'Hire Date', 'Created At', 'Certifications'];
    const rows = (result.results || []).map((row: any) => [
      row.id,
      row.first_name,
      row.last_name,
      row.email,
      row.cell_phone,
      row.status,
      row.employee_id || '',
      row.hourly_rate || '',
      row.hire_date || '',
      row.created_at,
      row.certifications || ''
    ]);

    const csv = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    return new Response(csv, {
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': `attachment; filename="caregivers-${new Date().toISOString().split('T')[0]}.csv"`
      }
    });
  } catch (error: any) {
    console.error("Error exporting caregivers:", error);
    return c.json({ error: error.message }, 500);
  }
});

export default app;
