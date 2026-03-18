// src/worker/routes/document-upload.ts
import { Hono } from 'hono';
import { triggerWebhook } from './webhooks';
import { uploadToDropbox } from '../services/dropbox-service';

interface Env {
  DB: D1Database;
  R2_BUCKET: R2Bucket;
  DROPBOX_ACCESS_TOKEN?: string;
}

const app = new Hono<{ Bindings: Env }>();

/**
 * Validate upload token and get candidate info
 */
app.get('/validate/:token', async (c) => {
  try {
    const token = c.req.param('token');

    const tokenRecord = await c.env.DB.prepare(`
      SELECT * FROM upload_tokens
      WHERE token = ? AND is_used = 0 AND expires_at > datetime('now')
    `).bind(token).first();

    if (!tokenRecord) {
      return c.json({ 
        valid: false, 
        error: 'Invalid or expired upload link' 
      }, 404);
    }

    return c.json({
      valid: true,
      firstName: tokenRecord.first_name,
      lastName: tokenRecord.last_name,
      email: tokenRecord.email,
      callSid: tokenRecord.call_sid
    });
  } catch (error) {
    console.error('Token validation error:', error);
    return c.json({ valid: false, error: 'Validation failed' }, 500);
  }
});

/**
 * Submit documents and complete application
 */
app.post('/submit/:token', async (c) => {
  try {
    const token = c.req.param('token');
    const formData = await c.req.formData();

    // Validate token
    const tokenRecord = await c.env.DB.prepare(`
      SELECT * FROM upload_tokens
      WHERE token = ? AND is_used = 0 AND expires_at > datetime('now')
    `).bind(token).first();

    if (!tokenRecord) {
      return c.json({ 
        success: false, 
        error: 'Invalid or expired upload link' 
      }, 404);
    }

    const callSid = tokenRecord.call_sid as string;

    // Get candidate name for Dropbox folder
    const firstName = tokenRecord.first_name as string || 'Unknown';
    const lastName = tokenRecord.last_name as string || 'Candidate';
    const sanitizedFirstName = firstName.replace(/[^a-zA-Z0-9]/g, '');
    const sanitizedLastName = lastName.replace(/[^a-zA-Z0-9]/g, '');
    const candidateFolder = `/Shared/Caregivers/${sanitizedFirstName}-${sanitizedLastName}`;
    
    // Generate date stamp in MM-DD-YYYY format
    const now = new Date();
    const dateStamp = `${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}-${now.getFullYear()}`;

    // Upload files to R2 and Dropbox
    const documentUrls: Record<string, string> = {};
    const dropboxUrls: Record<string, string> = {};
    const fileFields = [
      'resume',
      'driversLicense', 
      'ssnCard',
      'bankStatements',
      'rentUtilities',
      'payStubs'
    ];

    for (const field of fileFields) {
      const file = formData.get(field) as File | null;
      if (file && file.size > 0) {
        const timestamp = Date.now();
        const sanitizedName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
        const fileExtension = file.name.split('.').pop() || 'pdf';
        
        // Upload to R2
        const key = `applications/${callSid}/${field}_${timestamp}_${sanitizedName}`;
        await c.env.R2_BUCKET.put(key, file.stream(), {
          httpMetadata: {
            contentType: file.type,
          },
        });
        documentUrls[field] = `https://mochausercontent.com/${key}`;

        // Upload to Dropbox with normalized naming
        if (c.env.DROPBOX_ACCESS_TOKEN) {
          try {
            const fileBuffer = await file.arrayBuffer();
            
            // Normalize document type names
            const docTypeNames: Record<string, string> = {
              'resume': 'Resume',
              'driversLicense': 'DriversLicense',
              'ssnCard': 'SSNCard',
              'bankStatements': 'BankStatements',
              'rentUtilities': 'RentUtilities',
              'payStubs': 'PayStubs'
            };
            
            const normalizedFileName = `${sanitizedFirstName}-${sanitizedLastName}_${docTypeNames[field] || field}_${dateStamp}.${fileExtension}`;
            
            const dropboxResult = await uploadToDropbox(
              c.env,
              fileBuffer,
              normalizedFileName,
              candidateFolder
            );
            dropboxUrls[field] = dropboxResult.url;
            console.log(`${field} uploaded to Dropbox:`, dropboxResult.url);
          } catch (dropboxError) {
            console.error(`Failed to upload ${field} to Dropbox:`, dropboxError);
          }
        }
      }
    }

    // Get or create application record for this call
    let application = await c.env.DB.prepare(`
      SELECT * FROM applications WHERE call_sid = ?
    `).bind(callSid).first();

    if (!application) {
      // Create new application from phone interview data
      const result = await c.env.DB.prepare(`
        INSERT INTO applications (
          first_name, last_name, email, cell_phone,
          call_sid,
          resume_url, drivers_license_url, ssn_card_url,
          bank_statements_url, rent_utilities_url, pay_stubs_url,
          application_mode, application_status,
          created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'phone', 'documents_uploaded', datetime('now'), datetime('now'))
      `).bind(
        tokenRecord.first_name,
        tokenRecord.last_name,
        tokenRecord.email,
        tokenRecord.phone_number,
        callSid,
        documentUrls.resume || null,
        documentUrls.driversLicense || null,
        documentUrls.ssnCard || null,
        documentUrls.bankStatements || null,
        documentUrls.rentUtilities || null,
        documentUrls.payStubs || null
      ).run();

      application = await c.env.DB.prepare(`
        SELECT * FROM applications WHERE id = ?
      `).bind(result.meta.last_row_id).first();
    } else {
      // Update existing application with document URLs
      await c.env.DB.prepare(`
        UPDATE applications 
        SET resume_url = ?,
            drivers_license_url = ?,
            ssn_card_url = ?,
            bank_statements_url = ?,
            rent_utilities_url = ?,
            pay_stubs_url = ?,
            application_status = 'documents_uploaded',
            updated_at = datetime('now')
        WHERE call_sid = ?
      `).bind(
        documentUrls.resume || application.resume_url,
        documentUrls.driversLicense || application.drivers_license_url,
        documentUrls.ssnCard || application.ssn_card_url,
        documentUrls.bankStatements || application.bank_statements_url,
        documentUrls.rentUtilities || application.rent_utilities_url,
        documentUrls.payStubs || application.pay_stubs_url,
        callSid
      ).run();
    }

    // Mark token as used
    await c.env.DB.prepare(`
      UPDATE upload_tokens 
      SET is_used = 1, updated_at = datetime('now')
      WHERE token = ?
    `).bind(token).run();

    // Trigger webhook with normalized data
    const freshApplication = await c.env.DB.prepare(`
      SELECT * FROM applications WHERE call_sid = ?
    `).bind(callSid).first();

    if (freshApplication) {
      // Send document URLs (both R2 and Dropbox) to Zapier
      const documentUpdate = {
        callSid,
        firstName: tokenRecord.first_name,
        lastName: tokenRecord.last_name,
        email: tokenRecord.email,
        documents: {
          resume: documentUrls.resume || '',
          driversLicense: documentUrls.driversLicense || '',
          ssnCard: documentUrls.ssnCard || '',
          bankStatements: documentUrls.bankStatements || '',
          rentUtilities: documentUrls.rentUtilities || '',
          payStubs: documentUrls.payStubs || ''
        },
        dropboxDocuments: {
          resume: dropboxUrls.resume || '',
          driversLicense: dropboxUrls.driversLicense || '',
          ssnCard: dropboxUrls.ssnCard || '',
          bankStatements: dropboxUrls.bankStatements || '',
          rentUtilities: dropboxUrls.rentUtilities || '',
          payStubs: dropboxUrls.payStubs || ''
        },
        uploadedAt: new Date().toISOString()
      };
      
      try {
        await triggerWebhook(c.env as any, 'documents_uploaded', documentUpdate);
        console.log('Document upload notification sent to Zapier');
      } catch (webhookError) {
        console.error('Webhook trigger error:', webhookError);
        // Don't fail the upload if webhook fails
      }
    }

    return c.json({
      success: true,
      message: 'Documents uploaded successfully! Our team will review your application and be in touch soon.'
    });

  } catch (error) {
    console.error('Document upload error:', error);
    return c.json({ 
      success: false, 
      error: 'Failed to upload documents' 
    }, 500);
  }
});

export default app;
