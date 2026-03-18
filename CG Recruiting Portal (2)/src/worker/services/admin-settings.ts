type Env = {
  DB: D1Database;
  R2_BUCKET: R2Bucket;
  OPENAI_API_KEY?: string;
  FIRECRAWL_API_KEY?: string;
  HEYGEN_API_KEY?: string;
  TWILIO_ACCOUNT_SID?: string;
  TWILIO_AUTH_TOKEN?: string;
  TWILIO_PHONE_NUMBER?: string;
  DROPBOX_ACCESS_TOKEN?: string;
};

export interface SystemSetting {
  id: number;
  setting_category: string;
  setting_key: string;
  setting_value: string;
  setting_type: string;
  display_name: string;
  description: string;
  options?: string;
  is_editable: boolean;
}

export async function getAllSettings(env: Env): Promise<Record<string, SystemSetting[]>> {
  const db = env.DB;
  
  const settings = await db.prepare(`
    SELECT * FROM system_settings 
    ORDER BY setting_category, display_order, display_name
  `).all<SystemSetting>();
  
  // Group by category
  const grouped: Record<string, SystemSetting[]> = {};
  for (const setting of settings.results) {
    if (!grouped[setting.setting_category]) {
      grouped[setting.setting_category] = [];
    }
    grouped[setting.setting_category].push(setting);
  }
  
  return grouped;
}

export async function getSettingsByCategory(env: Env, category: string): Promise<SystemSetting[]> {
  const db = env.DB;
  
  const settings = await db.prepare(`
    SELECT * FROM system_settings 
    WHERE setting_category = ?
    ORDER BY display_order, display_name
  `).bind(category).all<SystemSetting>();
  
  return settings.results;
}

export async function getSetting(env: Env, key: string): Promise<string | null> {
  const db = env.DB;
  
  const setting = await db.prepare(`
    SELECT setting_value FROM system_settings WHERE setting_key = ?
  `).bind(key).first<{ setting_value: string }>();
  
  return setting?.setting_value || null;
}

export async function updateSetting(env: Env, key: string, value: string): Promise<void> {
  const db = env.DB;
  
  await db.prepare(`
    UPDATE system_settings 
    SET setting_value = ?, updated_at = CURRENT_TIMESTAMP 
    WHERE setting_key = ?
  `).bind(value, key).run();
}

export async function bulkUpdateSettings(env: Env, updates: { key: string; value: string }[]): Promise<void> {
  const db = env.DB;
  
  for (const update of updates) {
    await db.prepare(`
      UPDATE system_settings 
      SET setting_value = ?, updated_at = CURRENT_TIMESTAMP 
      WHERE setting_key = ?
    `).bind(update.value, update.key).run();
  }
}

export async function testAPIConnection(env: Env, apiType: string, apiKey?: string): Promise<{ success: boolean; message: string }> {
  try {
    switch (apiType) {
      case 'openai':
        const openaiKey = apiKey || await getSetting(env, 'openai_api_key') || env.OPENAI_API_KEY;
        if (!openaiKey) return { success: false, message: 'API key not configured' };
        
        const openaiRes = await fetch('https://api.openai.com/v1/models', {
          headers: { 'Authorization': `Bearer ${openaiKey}` }
        });
        
        return openaiRes.ok 
          ? { success: true, message: 'Connected successfully' }
          : { success: false, message: `Failed: ${openaiRes.statusText}` };
      
      case 'firecrawl':
        const firecrawlKey = apiKey || await getSetting(env, 'firecrawl_api_key') || env.FIRECRAWL_API_KEY;
        if (!firecrawlKey) return { success: false, message: 'API key not configured' };
        
        const firecrawlRes = await fetch('https://api.firecrawl.dev/v0/scrape', {
          method: 'POST',
          headers: { 
            'Authorization': `Bearer ${firecrawlKey}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ url: 'https://example.com' })
        });
        
        return firecrawlRes.ok || firecrawlRes.status === 402
          ? { success: true, message: 'Connected successfully' }
          : { success: false, message: `Failed: ${firecrawlRes.statusText}` };
      
      case 'heygen':
        const heygenKey = apiKey || await getSetting(env, 'heygen_api_key') || env.HEYGEN_API_KEY;
        if (!heygenKey) return { success: false, message: 'API key not configured' };
        
        return { success: true, message: 'API key configured (test endpoint not available)' };
      
      case 'elevenlabs':
        const elevenLabsKey = apiKey || await getSetting(env, 'elevenlabs_api_key');
        if (!elevenLabsKey) return { success: false, message: 'API key not configured' };
        
        const elevenLabsRes = await fetch('https://api.elevenlabs.io/v1/voices', {
          headers: { 'xi-api-key': elevenLabsKey }
        });
        
        return elevenLabsRes.ok
          ? { success: true, message: 'Connected successfully' }
          : { success: false, message: `Failed: ${elevenLabsRes.statusText}` };
      
      case 'twilio':
        const twilioSid = apiKey || await getSetting(env, 'twilio_account_sid') || env.TWILIO_ACCOUNT_SID;
        const twilioToken = await getSetting(env, 'twilio_auth_token') || env.TWILIO_AUTH_TOKEN;
        if (!twilioSid || !twilioToken) return { success: false, message: 'Credentials not configured' };
        
        const twilioRes = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${twilioSid}.json`, {
          headers: {
            'Authorization': 'Basic ' + btoa(`${twilioSid}:${twilioToken}`)
          }
        });
        
        return twilioRes.ok
          ? { success: true, message: 'Connected successfully' }
          : { success: false, message: `Failed: ${twilioRes.statusText}` };
      
      case 'dropbox':
        const dropboxToken = apiKey || await getSetting(env, 'dropbox_access_token') || env.DROPBOX_ACCESS_TOKEN;
        if (!dropboxToken) return { success: false, message: 'Access token not configured' };
        
        const dropboxRes = await fetch('https://api.dropboxapi.com/2/users/get_current_account', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${dropboxToken}`,
            'Content-Type': 'application/json'
          }
        });
        
        return dropboxRes.ok
          ? { success: true, message: 'Connected successfully' }
          : { success: false, message: `Failed: ${dropboxRes.statusText}` };
      
      default:
        return { success: false, message: 'Unknown API type' };
    }
  } catch (error) {
    return { success: false, message: `Error: ${(error as Error).message}` };
  }
}

export async function testWebhook(webhookUrl: string): Promise<{ success: boolean; message: string; status?: number }> {
  try {
    const testPayload = {
      test: true,
      timestamp: new Date().toISOString(),
      message: 'Test webhook from Visiting Angels ATS'
    };
    
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(testPayload)
    });
    
    return {
      success: response.ok,
      message: response.ok ? 'Webhook test successful' : `Failed with status ${response.status}`,
      status: response.status
    };
  } catch (error) {
    return {
      success: false,
      message: `Error: ${(error as Error).message}`
    };
  }
}
