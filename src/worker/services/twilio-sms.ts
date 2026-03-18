/**
 * Twilio SMS Service - Send text messages via Twilio API
 */

export interface SendSmsOptions {
  to: string;
  body: string;
  from?: string;
}

export interface SendSmsResult {
  success: boolean;
  messageSid?: string;
  error?: string;
  devMode?: boolean;
}

/**
 * Send an SMS message using Twilio
 */
export async function sendSms(
  env: Env,
  options: SendSmsOptions
): Promise<SendSmsResult> {
  // Check if Twilio credentials are configured
  if (!env.TWILIO_ACCOUNT_SID || !env.TWILIO_AUTH_TOKEN || !env.TWILIO_PHONE_NUMBER) {
    console.log('[DEV MODE] Twilio not configured. Would send SMS:', {
      to: options.to,
      body: options.body,
      from: options.from || env.TWILIO_PHONE_NUMBER
    });
    
    return {
      success: true,
      devMode: true,
      messageSid: 'DEV_MODE_' + Date.now()
    };
  }

  try {
    const accountSid = env.TWILIO_ACCOUNT_SID;
    const authToken = env.TWILIO_AUTH_TOKEN;
    const fromNumber = options.from || env.TWILIO_PHONE_NUMBER;

    // Create Twilio API request
    const url = `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`;
    
    const body = new URLSearchParams({
      To: options.to,
      From: fromNumber,
      Body: options.body
    });

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': 'Basic ' + btoa(`${accountSid}:${authToken}`),
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: body.toString()
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: 'Unknown error' })) as any;
      console.error('Twilio API error:', errorData);
      
      return {
        success: false,
        error: errorData.message || `HTTP ${response.status}: ${response.statusText}`
      };
    }

    const data = await response.json() as any;
    
    return {
      success: true,
      messageSid: data.sid
    };

  } catch (error) {
    console.error('Error sending SMS:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
}

/**
 * Replace template variables in SMS content
 */
export function replaceSmsVariables(
  template: string,
  variables: Record<string, string>
): string {
  let result = template;
  
  for (const [key, value] of Object.entries(variables)) {
    const regex = new RegExp(`{{${key}}}`, 'g');
    result = result.replace(regex, value);
  }
  
  return result;
}
