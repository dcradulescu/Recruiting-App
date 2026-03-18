// src/worker/routes/phone-interview.ts
import { Hono } from 'hono';

interface Env {
  DB: D1Database;
  TWILIO_ACCOUNT_SID?: string;
  TWILIO_AUTH_TOKEN?: string;
  TWILIO_PHONE_NUMBER?: string;
}
import { initiatePhoneInterview } from '../services/twilio-service';

const app = new Hono<{ Bindings: Env }>();

/**
 * Request a phone interview - candidate submits contact info
 */
app.post('/request', async (c) => {
  try {
    const body = await c.req.json();
    const { firstName, lastName, email, phoneNumber } = body;

    if (!firstName || !lastName || !email || !phoneNumber) {
      return c.json({ error: 'Missing required fields' }, 400);
    }

    // Validate phone number format (basic check)
    const phoneRegex = /^\+?1?\d{10,15}$/;
    if (!phoneRegex.test(phoneNumber.replace(/[\s\-\(\)]/g, ''))) {
      return c.json({ error: 'Invalid phone number format' }, 400);
    }

    // Store request in database
    const result = await c.env.DB.prepare(`
      INSERT INTO phone_interview_requests (
        first_name, last_name, email, phone_number,
        request_status, created_at, updated_at
      ) VALUES (?, ?, ?, ?, 'pending', datetime('now'), datetime('now'))
    `).bind(firstName, lastName, email, phoneNumber).run();

    const requestId = result.meta.last_row_id;

    // Get webhook base URL
    const webhookBaseUrl = new URL(c.req.url).origin;

    // Initiate Twilio call
    const callResult = await initiatePhoneInterview(
      c.env,
      {
        toPhoneNumber: phoneNumber,
        firstName,
        lastName,
        email
      },
      webhookBaseUrl
    );

    // Update request with call SID
    await c.env.DB.prepare(`
      UPDATE phone_interview_requests 
      SET call_sid = ?, request_status = 'calling', updated_at = datetime('now')
      WHERE id = ?
    `).bind(callResult.callSid, requestId).run();

    return c.json({
      success: true,
      message: `Sarah will call you at ${phoneNumber} in just a moment!`,
      callSid: callResult.callSid,
      requestId
    });

  } catch (error: any) {
    console.error('Phone interview request failed:', error);
    
    if (error.message?.includes('Twilio')) {
      return c.json({ 
        error: 'Phone service temporarily unavailable. Please try the standard application form instead.' 
      }, 503);
    }
    
    return c.json({ error: 'Failed to initiate phone interview' }, 500);
  }
});

/**
 * Get phone interview request status
 */
app.get('/status/:requestId', async (c) => {
  try {
    const requestId = c.req.param('requestId');

    const result = await c.env.DB.prepare(`
      SELECT id, first_name, last_name, email, phone_number, 
             call_sid, request_status, created_at
      FROM phone_interview_requests
      WHERE id = ?
    `).bind(requestId).first();

    if (!result) {
      return c.json({ error: 'Request not found' }, 404);
    }

    return c.json({
      requestId: result.id,
      firstName: result.first_name,
      lastName: result.last_name,
      status: result.request_status,
      callSid: result.call_sid,
      createdAt: result.created_at
    });

  } catch (error) {
    console.error('Failed to get request status:', error);
    return c.json({ error: 'Failed to get status' }, 500);
  }
});

export default app;
