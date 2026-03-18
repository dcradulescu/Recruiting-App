import { Hono } from "hono";
import { z } from "zod";

const app = new Hono<{ Bindings: Env }>();

// ============================================================================
// Validation Schemas
// ============================================================================

const CreateEmployeeSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  email: z.string().email(),
  phone: z.string().optional(),
  jobTitle: z.string().optional(),
  department: z.enum(['administration', 'recruiting', 'scheduling', 'billing', 'client_services', 'human_resources']).optional(),
  role: z.enum(['admin', 'manager', 'coordinator', 'recruiter', 'scheduler', 'accountant']),
});

const UpdateEmployeeSchema = CreateEmployeeSchema.partial().extend({
  status: z.enum(['active', 'inactive', 'on_leave', 'terminated']).optional(),
});

const EmployeePermissionsSchema = z.object({
  canManageCaregivers: z.boolean().default(false),
  canManageClients: z.boolean().default(false),
  canManageScheduling: z.boolean().default(false),
  canManageBilling: z.boolean().default(false),
  canViewReports: z.boolean().default(false),
  canManageEmployees: z.boolean().default(false),
  isAdmin: z.boolean().default(false),
});

// ============================================================================
// Core Employee CRUD
// ============================================================================

// GET /api/employees - List all employees
app.get("/employees", async (c) => {
  try {
    const db = c.env.DB;
    const { status, department, role, page = '1', pageSize = '50' } = c.req.query();

    let query = "SELECT * FROM office_employees WHERE 1=1";
    const params: any[] = [];

    if (status) {
      query += " AND status = ?";
      params.push(status);
    }

    if (department) {
      query += " AND department = ?";
      params.push(department);
    }

    if (role) {
      query += " AND role = ?";
      params.push(role);
    }

    query += " ORDER BY last_name, first_name";
    query += " LIMIT ? OFFSET ?";
    const limit = parseInt(pageSize);
    const offset = (parseInt(page) - 1) * limit;
    params.push(limit, offset);

    const result = await db.prepare(query).bind(...params).all();
    const countResult = await db.prepare("SELECT COUNT(*) as total FROM office_employees").first();

    return c.json({
      employees: result.results,
      total: countResult?.total || 0,
      page: parseInt(page),
      pageSize: limit,
    });
  } catch (error: any) {
    console.error("Error fetching employees:", error);
    return c.json({ error: error.message }, 500);
  }
});

// GET /api/employees/:id - Get single employee with all related data
app.get("/employees/:id", async (c) => {
  try {
    const db = c.env.DB;
    const id = parseInt(c.req.param("id"));

    const employee = await db.prepare("SELECT * FROM office_employees WHERE id = ?").bind(id).first();
    
    if (!employee) {
      return c.json({ error: "Employee not found" }, 404);
    }

    const [permissions, notes] = await Promise.all([
      db.prepare("SELECT * FROM employee_permissions WHERE employee_id = ?").bind(id).first(),
      db.prepare("SELECT * FROM employee_notes WHERE employee_id = ? ORDER BY created_at DESC").bind(id).all(),
    ]);

    return c.json({
      employee,
      permissions,
      notes: notes.results,
    });
  } catch (error: any) {
    console.error("Error fetching employee:", error);
    return c.json({ error: error.message }, 500);
  }
});

// POST /api/employees - Create new employee
app.post("/employees", async (c) => {
  try {
    const db = c.env.DB;
    const body = await c.req.json();
    const data = CreateEmployeeSchema.parse(body);

    const result = await db.prepare(`
      INSERT INTO office_employees (
        first_name, last_name, email, phone, job_title, department, role,
        status, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, 'active', datetime('now'), datetime('now'))
    `).bind(
      data.firstName,
      data.lastName,
      data.email,
      data.phone || null,
      data.jobTitle || null,
      data.department || null,
      data.role
    ).run();

    const employeeId = result.meta.last_row_id;

    // Create default permissions
    await db.prepare(`
      INSERT INTO employee_permissions (
        employee_id, can_manage_caregivers, can_manage_clients, can_manage_scheduling,
        can_manage_billing, can_view_reports, can_manage_employees, is_admin,
        created_at, updated_at
      ) VALUES (?, 0, 0, 0, 0, 0, 0, 0, datetime('now'), datetime('now'))
    `).bind(employeeId).run();

    return c.json({ 
      id: employeeId,
      message: "Employee created successfully" 
    }, 201);
  } catch (error: any) {
    console.error("Error creating employee:", error);
    if (error.name === 'ZodError') {
      return c.json({ error: "Validation error", details: error.errors }, 400);
    }
    return c.json({ error: error.message }, 500);
  }
});

// PUT /api/employees/:id - Update employee
app.put("/employees/:id", async (c) => {
  try {
    const db = c.env.DB;
    const id = parseInt(c.req.param("id"));
    const body = await c.req.json();
    const data = UpdateEmployeeSchema.parse(body);

    const updates: string[] = [];
    const values: any[] = [];

    if (data.firstName !== undefined) { updates.push("first_name = ?"); values.push(data.firstName); }
    if (data.lastName !== undefined) { updates.push("last_name = ?"); values.push(data.lastName); }
    if (data.email !== undefined) { updates.push("email = ?"); values.push(data.email); }
    if (data.phone !== undefined) { updates.push("phone = ?"); values.push(data.phone); }
    if (data.jobTitle !== undefined) { updates.push("job_title = ?"); values.push(data.jobTitle); }
    if (data.department !== undefined) { updates.push("department = ?"); values.push(data.department); }
    if (data.role !== undefined) { updates.push("role = ?"); values.push(data.role); }
    if (data.status !== undefined) { updates.push("status = ?"); values.push(data.status); }

    if (updates.length === 0) {
      return c.json({ error: "No fields to update" }, 400);
    }

    updates.push("updated_at = datetime('now')");
    values.push(id);

    await db.prepare(`
      UPDATE office_employees 
      SET ${updates.join(", ")}
      WHERE id = ?
    `).bind(...values).run();

    return c.json({ message: "Employee updated successfully" });
  } catch (error: any) {
    console.error("Error updating employee:", error);
    return c.json({ error: error.message }, 500);
  }
});

// ============================================================================
// Employee Permissions
// ============================================================================

app.put("/employees/:id/permissions", async (c) => {
  try {
    const db = c.env.DB;
    const employeeId = parseInt(c.req.param("id"));
    const body = await c.req.json();
    const data = EmployeePermissionsSchema.parse(body);

    await db.prepare(`
      UPDATE employee_permissions
      SET
        can_manage_caregivers = ?,
        can_manage_clients = ?,
        can_manage_scheduling = ?,
        can_manage_billing = ?,
        can_view_reports = ?,
        can_manage_employees = ?,
        is_admin = ?,
        updated_at = datetime('now')
      WHERE employee_id = ?
    `).bind(
      data.canManageCaregivers ? 1 : 0,
      data.canManageClients ? 1 : 0,
      data.canManageScheduling ? 1 : 0,
      data.canManageBilling ? 1 : 0,
      data.canViewReports ? 1 : 0,
      data.canManageEmployees ? 1 : 0,
      data.isAdmin ? 1 : 0,
      employeeId
    ).run();

    return c.json({ message: "Permissions updated successfully" });
  } catch (error: any) {
    console.error("Error updating permissions:", error);
    return c.json({ error: error.message }, 500);
  }
});

// ============================================================================
// Employee Notes
// ============================================================================

app.post("/employees/:id/notes", async (c) => {
  try {
    const db = c.env.DB;
    const employeeId = parseInt(c.req.param("id"));
    const body = await c.req.json();

    const result = await db.prepare(`
      INSERT INTO employee_notes (
        employee_id, note_text, created_by,
        created_at, updated_at
      ) VALUES (?, ?, ?, datetime('now'), datetime('now'))
    `).bind(
      employeeId,
      body.noteText,
      body.createdBy || null
    ).run();

    return c.json({ id: result.meta.last_row_id, message: "Note added successfully" }, 201);
  } catch (error: any) {
    console.error("Error adding note:", error);
    return c.json({ error: error.message }, 500);
  }
});

export default app;
