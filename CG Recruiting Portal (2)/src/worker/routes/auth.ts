import { Hono } from "hono";
import {
  exchangeCodeForSessionToken,
  getOAuthRedirectUrl,
  authMiddleware,
  deleteSession,
  MOCHA_SESSION_TOKEN_COOKIE_NAME,
} from "@getmocha/users-service/backend";
import { getCookie, setCookie } from "hono/cookie";

const app = new Hono<{ Bindings: Env }>();

// Obtain redirect URL from the Mocha Users Service
app.get("/oauth/google/redirect_url", async (c) => {
  const redirectUrl = await getOAuthRedirectUrl("google", {
    apiUrl: c.env.MOCHA_USERS_SERVICE_API_URL,
    apiKey: c.env.MOCHA_USERS_SERVICE_API_KEY,
  });

  return c.json({ redirectUrl }, 200);
});

// Exchange the code for a session token
app.post("/sessions", async (c) => {
  const body = await c.req.json();

  if (!body.code) {
    return c.json({ error: "No authorization code provided" }, 400);
  }

  const sessionToken = await exchangeCodeForSessionToken(body.code, {
    apiUrl: c.env.MOCHA_USERS_SERVICE_API_URL,
    apiKey: c.env.MOCHA_USERS_SERVICE_API_KEY,
  });

  setCookie(c, MOCHA_SESSION_TOKEN_COOKIE_NAME, sessionToken, {
    httpOnly: true,
    path: "/",
    sameSite: "none",
    secure: true,
    maxAge: 60 * 24 * 60 * 60, // 60 days
  });

  return c.json({ success: true }, 200);
});

// Get the current user object for the frontend
app.get("/users/me", authMiddleware, async (c) => {
  const user = c.get("user");
  
  // Try to find associated candidate record
  const db = c.env.DB;
  const candidate = await db
    .prepare("SELECT * FROM candidates WHERE user_id = ?")
    .bind(user?.id)
    .first();
  
  // Check admin role
  const adminRole = await db
    .prepare("SELECT role, permissions FROM admin_roles WHERE user_id = ?")
    .bind(user?.id)
    .first() as any;
  
  return c.json({ 
    user, 
    candidate,
    role: adminRole?.role || null,
    permissions: adminRole?.permissions ? JSON.parse(adminRole.permissions) : []
  });
});

// Link a candidate account to the current user
app.post("/link-candidate", authMiddleware, async (c) => {
  const user = c.get("user");
  const body = await c.req.json();
  const { email } = body;
  
  if (!email) {
    return c.json({ error: "Email is required" }, 400);
  }
  
  const db = c.env.DB;
  
  // Find candidate by email
  const candidate = await db
    .prepare("SELECT * FROM candidates WHERE email = ?")
    .bind(email.toLowerCase())
    .first();
  
  if (!candidate) {
    return c.json({ error: "No candidate found with that email address" }, 404);
  }
  
  // Check if already linked to another user
  if (candidate.user_id && candidate.user_id !== user?.id) {
    return c.json({ error: "This candidate is already linked to another account" }, 400);
  }
  
  // Link the candidate to this user
  await db
    .prepare("UPDATE candidates SET user_id = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?")
    .bind(user?.id, candidate.id)
    .run();
  
  return c.json({ success: true, candidate });
});

// Call this from the frontend to log out the user
app.get("/logout", async (c) => {
  const sessionToken = getCookie(c, MOCHA_SESSION_TOKEN_COOKIE_NAME);

  if (typeof sessionToken === "string") {
    await deleteSession(sessionToken, {
      apiUrl: c.env.MOCHA_USERS_SERVICE_API_URL,
      apiKey: c.env.MOCHA_USERS_SERVICE_API_KEY,
    });
  }

  setCookie(c, MOCHA_SESSION_TOKEN_COOKIE_NAME, "", {
    httpOnly: true,
    path: "/",
    sameSite: "none",
    secure: true,
    maxAge: 0,
  });

  return c.json({ success: true }, 200);
});

export default app;
