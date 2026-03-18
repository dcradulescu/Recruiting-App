/**
 * Email helper utilities with graceful degradation for development
 */

interface SendEmailParams {
  to: string | string[];
  subject: string;
  html: string;
  from?: string;
  replyTo?: string;
}

/**
 * Safely send an email with environment-aware error handling
 * In production: sends emails normally
 * In development: skips sending and logs a message (email service not available)
 */
export async function sendEmail(
  env: Env,
  params: SendEmailParams
): Promise<{ success: boolean; error?: string }> {
  // Check if email service is available
  if (!env.MOCHA_USERS_SERVICE_API_URL || !env.MOCHA_USERS_SERVICE_API_KEY) {
    console.log('[DEV MODE] Email sending skipped - service not available in development');
    console.log('[DEV MODE] Would have sent email:', {
      to: params.to,
      subject: params.subject,
      from: params.from || 'noreply@app.com'
    });
    return { success: true }; // Return success so workflows continue
  }

  try {
    const response = await fetch(`${env.MOCHA_USERS_SERVICE_API_URL}/emails`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${env.MOCHA_USERS_SERVICE_API_KEY}`
      },
      body: JSON.stringify({
        to: params.to,
        subject: params.subject,
        html: params.html,
        from: params.from,
        replyTo: params.replyTo
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Email service error:', errorText);
      return { 
        success: false, 
        error: `Email service returned ${response.status}: ${errorText}` 
      };
    }

    return { success: true };
  } catch (error: any) {
    // Check if this is the dev environment error
    if (error.message?.includes('emails-service') || error.message?.includes('EmailService')) {
      console.log('[DEV MODE] Email sending skipped - service not available in development');
      return { success: true }; // Allow workflows to continue
    }

    console.error('Error sending email:', error);
    return { 
      success: false, 
      error: error.message || 'Unknown error sending email' 
    };
  }
}

/**
 * Check if email service is available in current environment
 */
export function isEmailServiceAvailable(env: Env): boolean {
  return !!(env.MOCHA_USERS_SERVICE_API_URL && env.MOCHA_USERS_SERVICE_API_KEY);
}
