import { Hono } from "hono";
import { testAPIConnection, testWebhook } from "../services/admin-settings";

const app = new Hono<{ Bindings: Env }>();

// Get all settings grouped by category
app.get("/", async (c) => {
  try {
    const db = c.env.DB;
    
    const settings = await db.prepare(`
      SELECT * FROM system_settings
      ORDER BY setting_category, display_name
    `).all();

    const grouped: Record<string, any[]> = {};
    for (const setting of settings.results) {
      if (!grouped[setting.setting_category as string]) {
        grouped[setting.setting_category as string] = [];
      }
      grouped[setting.setting_category as string].push(setting);
    }

    return c.json({ settings: grouped });
  } catch (error: any) {
    console.error("Error fetching settings:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Get single setting by key
app.get("/:key", async (c) => {
  try {
    const db = c.env.DB;
    const key = c.req.param("key");

    const setting = await db.prepare(`
      SELECT * FROM system_settings WHERE setting_key = ?
    `).bind(key).first();

    if (!setting) {
      return c.json({ error: "Setting not found" }, 404);
    }

    return c.json({ setting });
  } catch (error: any) {
    console.error("Error fetching setting:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Update setting
app.put("/:key", async (c) => {
  try {
    const db = c.env.DB;
    const key = c.req.param("key");
    const body = await c.req.json();

    await db.prepare(`
      UPDATE system_settings
      SET setting_value = ?, updated_at = CURRENT_TIMESTAMP
      WHERE setting_key = ?
    `).bind(body.value, key).run();

    return c.json({ success: true });
  } catch (error: any) {
    console.error("Error updating setting:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Bulk update settings
app.post("/bulk-update", async (c) => {
  try {
    const db = c.env.DB;
    const body = await c.req.json();

    for (const update of body.updates) {
      await db.prepare(`
        UPDATE system_settings
        SET setting_value = ?, updated_at = CURRENT_TIMESTAMP
        WHERE setting_key = ?
      `).bind(update.value, update.key).run();
    }

    return c.json({ success: true });
  } catch (error: any) {
    console.error("Error bulk updating settings:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Test API connection
app.post("/test-api/:apiType", async (c) => {
  try {
    const apiType = c.req.param("apiType");
    const body = await c.req.json().catch(() => ({}));
    const apiKey = body.apiKey;

    const result = await testAPIConnection(c.env, apiType, apiKey);
    return c.json(result);
  } catch (error: any) {
    console.error("Error testing API connection:", error);
    return c.json({ success: false, message: error.message }, 500);
  }
});

// Test webhook
app.post("/test-webhook", async (c) => {
  try {
    const body = await c.req.json();
    const result = await testWebhook(body.webhookUrl);
    return c.json(result);
  } catch (error: any) {
    console.error("Error testing webhook:", error);
    return c.json({ success: false, message: error.message }, 500);
  }
});

export default app;
