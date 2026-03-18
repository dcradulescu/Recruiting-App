import { Context } from "hono";

export async function requireAdmin(c: Context<{ Bindings: Env }>) {
  const user = c.get("user");
  
  if (!user?.id) {
    return c.json({ error: "Authentication required" }, 401);
  }

  const db = c.env.DB;
  const adminRole = await db
    .prepare("SELECT * FROM admin_roles WHERE user_id = ?")
    .bind(user.id)
    .first();

  if (!adminRole || (adminRole as any).role !== "admin") {
    return c.json({ error: "Admin access required" }, 403);
  }

  return null; // No error, user is admin
}

export async function requireAdminOrRecruiter(c: Context<{ Bindings: Env }>) {
  const user = c.get("user");
  
  if (!user?.id) {
    return c.json({ error: "Authentication required" }, 401);
  }

  const db = c.env.DB;
  const adminRole = await db
    .prepare("SELECT * FROM admin_roles WHERE user_id = ?")
    .bind(user.id)
    .first();

  if (!adminRole || !["admin", "recruiter"].includes((adminRole as any).role)) {
    return c.json({ error: "Recruiter or admin access required" }, 403);
  }

  return null; // No error, user has required role
}

export async function getUserRole(c: Context<{ Bindings: Env }>) {
  const user = c.get("user");
  
  if (!user?.id) {
    return null;
  }

  const db = c.env.DB;
  const adminRole = await db
    .prepare("SELECT * FROM admin_roles WHERE user_id = ?")
    .bind(user.id)
    .first() as any;

  return adminRole?.role || null;
}
