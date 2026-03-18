import { Hono } from "hono";

const app = new Hono<{ Bindings: Env }>();

// Get all webhook endpoints
app.get("/", async (c) => {
  try {
    const db = c.env.DB;
    
    const webhooks = await db.prepare(`
      SELECT * FROM webhook_endpoints
      ORDER BY event_type, name
    `).all();

    return c.json({ webhooks: webhooks.results });
  } catch (error: any) {
    console.error("Error fetching webhooks:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Create webhook endpoint
app.post("/", async (c) => {
  try {
    const db = c.env.DB;
    const body = await c.req.json();

    const result = await db.prepare(`
      INSERT INTO webhook_endpoints (
        name, url, event_type, is_active, secret_key,
        retry_count, timeout_seconds, headers
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(
      body.name,
      body.url,
      body.eventType,
      body.isActive ? 1 : 0,
      body.secretKey || null,
      body.retryCount || 3,
      body.timeoutSeconds || 30,
      body.headers ? JSON.stringify(body.headers) : null
    ).run();

    return c.json({ 
      success: true, 
      id: result.meta.last_row_id 
    }, 201);
  } catch (error: any) {
    console.error("Error creating webhook:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Update webhook endpoint
app.put("/:id", async (c) => {
  try {
    const db = c.env.DB;
    const id = c.req.param("id");
    const body = await c.req.json();

    await db.prepare(`
      UPDATE webhook_endpoints
      SET name = ?, url = ?, event_type = ?, is_active = ?,
          secret_key = ?, retry_count = ?, timeout_seconds = ?,
          headers = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).bind(
      body.name,
      body.url,
      body.eventType,
      body.isActive ? 1 : 0,
      body.secretKey || null,
      body.retryCount || 3,
      body.timeoutSeconds || 30,
      body.headers ? JSON.stringify(body.headers) : null,
      id
    ).run();

    return c.json({ success: true });
  } catch (error: any) {
    console.error("Error updating webhook:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Delete webhook endpoint
app.delete("/:id", async (c) => {
  try {
    const db = c.env.DB;
    const id = c.req.param("id");

    await db.prepare("DELETE FROM webhook_endpoints WHERE id = ?")
      .bind(id)
      .run();

    return c.json({ success: true });
  } catch (error: any) {
    console.error("Error deleting webhook:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Test webhook endpoint
app.post("/:id/test", async (c) => {
  try {
    const db = c.env.DB;
    const id = c.req.param("id");

    const webhook = await db.prepare("SELECT * FROM webhook_endpoints WHERE id = ?")
      .bind(id)
      .first();

    if (!webhook) {
      return c.json({ error: "Webhook not found" }, 404);
    }

    const testPayload = {
      event: webhook.event_type,
      timestamp: new Date().toISOString(),
      test: true,
      data: {
        message: "This is a test webhook payload"
      }
    };

    const headers: Record<string, string> = {
      'Content-Type': 'application/json'
    };

    if (webhook.secret_key) {
      headers['X-Webhook-Secret'] = webhook.secret_key as string;
    }

    if (webhook.headers) {
      const customHeaders = JSON.parse(webhook.headers as string);
      Object.assign(headers, customHeaders);
    }

    const response = await fetch(webhook.url as string, {
      method: 'POST',
      headers,
      body: JSON.stringify(testPayload)
    });

    const status = response.status;
    const statusText = response.statusText;

    await db.prepare(`
      UPDATE webhook_endpoints
      SET last_triggered_at = CURRENT_TIMESTAMP,
          last_status = ?,
          error_count = CASE WHEN ? >= 200 AND ? < 300 THEN 0 ELSE error_count + 1 END
      WHERE id = ?
    `).bind(statusText, status, status, id).run();

    return c.json({ 
      success: status >= 200 && status < 300,
      status,
      statusText
    });
  } catch (error: any) {
    console.error("Error testing webhook:", error);
    return c.json({ error: error.message }, 500);
  }
});

export default app;
