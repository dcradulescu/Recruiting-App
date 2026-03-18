import { Hono } from 'hono';

const app = new Hono<{ Bindings: Env }>();

export async function triggerWebhook(
  env: Env,
  eventType: string,
  payload: Record<string, any>
) {
  try {
    // Try to get webhooks, but handle if table doesn't exist
    let webhooks;
    try {
      const result = await env.DB.prepare(
        'SELECT * FROM webhooks WHERE event_types LIKE ? AND is_active = 1'
      ).bind(`%${eventType}%`).all();
      webhooks = result.results || [];
    } catch (error) {
      // Table doesn't exist yet, just log and continue
      console.log('Webhooks table not found, skipping webhook triggers');
      return;
    }

    if (!webhooks || webhooks.length === 0) {
      console.log(`No active webhooks found for event: ${eventType}`);
      return;
    }

    const webhookPromises = webhooks.map(async (webhook: any) => {
      if (!webhook.url) {
        console.log(`Webhook ${webhook.id} has no URL configured`);
        return;
      }

      try {
        const response = await fetch(webhook.url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(webhook.secret_key ? { 'X-Webhook-Secret': webhook.secret_key } : {}),
          },
          body: JSON.stringify({
            event: eventType,
            timestamp: new Date().toISOString(),
            data: payload,
          }),
        });

        // Update last triggered time
        await env.DB.prepare(
          'UPDATE webhooks SET last_triggered_at = datetime("now") WHERE id = ?'
        ).bind(webhook.id).run();

        if (!response.ok) {
          console.error(
            `Webhook ${webhook.id} failed with status ${response.status}`
          );
        }
      } catch (error) {
        console.error(`Failed to trigger webhook ${webhook.id}:`, error);
      }
    });

    await Promise.allSettled(webhookPromises);
  } catch (error) {
    console.error('Error in triggerWebhook:', error);
  }
}

// Get all webhooks
app.get('/webhooks', async (c) => {
  try {
    const result = await c.env.DB.prepare(
      'SELECT * FROM webhooks ORDER BY created_at DESC'
    ).all();
    
    // Transform to expected format
    const webhooks = (result.results || []).map((w: any) => ({
      id: w.id,
      label: w.name,
      eventType: w.event_types,
      webhookUrl: w.url,
      isActive: w.is_active === 1,
      secretKey: w.secret_key,
      lastTriggeredAt: w.last_triggered_at,
      createdAt: w.created_at,
      updatedAt: w.updated_at,
    }));
    
    return c.json({ success: true, webhooks });
  } catch (error) {
    console.error('Failed to fetch webhooks:', error);
    return c.json({ success: true, webhooks: [] }); // Return empty array if table doesn't exist
  }
});

// Create a new webhook
app.post('/webhooks', async (c) => {
  try {
    const { label, eventType, webhookUrl, secretKey } = await c.req.json();

    if (!label || !eventType) {
      return c.json({ success: false, error: 'Missing required fields' }, 400);
    }

    const result = await c.env.DB.prepare(`
      INSERT INTO webhooks (name, event_types, url, secret_key, created_at, updated_at)
      VALUES (?, ?, ?, ?, datetime('now'), datetime('now'))
    `).bind(label, eventType, webhookUrl || null, secretKey || null).run();

    return c.json({
      success: true,
      webhookId: result.meta?.last_row_id,
    });
  } catch (error) {
    console.error('Failed to create webhook:', error);
    return c.json(
      { success: false, error: 'Failed to create webhook' },
      500
    );
  }
});

// Update a webhook
app.put('/webhooks/:id', async (c) => {
  try {
    const id = c.req.param('id');
    const { label, eventType, webhookUrl, isActive, secretKey } = await c.req.json();

    await c.env.DB.prepare(`
      UPDATE webhooks
      SET name = ?, event_types = ?, url = ?, is_active = ?, secret_key = ?, updated_at = datetime('now')
      WHERE id = ?
    `).bind(label, eventType, webhookUrl || null, isActive ? 1 : 0, secretKey || null, id).run();

    return c.json({ success: true });
  } catch (error) {
    console.error('Failed to update webhook:', error);
    return c.json(
      { success: false, error: 'Failed to update webhook' },
      500
    );
  }
});

// Delete a webhook
app.delete('/webhooks/:id', async (c) => {
  try {
    const id = c.req.param('id');
    await c.env.DB.prepare('DELETE FROM webhooks WHERE id = ?').bind(id).run();
    return c.json({ success: true });
  } catch (error) {
    console.error('Failed to delete webhook:', error);
    return c.json(
      { success: false, error: 'Failed to delete webhook' },
      500
    );
  }
});

export default app;
