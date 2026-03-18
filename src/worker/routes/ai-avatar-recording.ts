// src/worker/routes/ai-avatar-recording.ts
import { Hono } from 'hono';
import { uploadToDropbox, uploadTextToDropbox } from '../services/dropbox-service';
import { triggerWebhook } from './webhooks';
import { normalizeApplicationData } from '../utils/data-normalizer';
import { calculateInterviewScores, formatScoresForDB } from '../services/interview-scoring';
import { completeInterview1 } from '../services/pipeline-manager';

type Env = {
  DB: D1Database;
  DROPBOX_ACCESS_TOKEN?: string;
  ZAPIER_WEBHOOK_URL?: string;
};

const app = new Hono<{ Bindings: Env }>();

/**
 * Upload avatar interview recording to Dropbox
 */
app.post('/upload-recording', async (c) => {
  try {
    const formData = await c.req.formData();
    const recordingFile = formData.get('recording') as File;
    const applicationId = formData.get('applicationId') as string;
    const firstName = formData.get('firstName') as string;
    const lastName = formData.get('lastName') as string;

    if (!recordingFile) {
      return c.json({ error: 'No recording file provided' }, 400);
    }

    if (!applicationId) {
      return c.json({ error: 'Application ID required' }, 400);
    }

    // Convert File to ArrayBuffer
    const arrayBuffer = await recordingFile.arrayBuffer();

    // Upload to Dropbox - sanitize names to remove special characters
    const sanitizedFirstName = (firstName || 'Unknown').replace(/[^a-zA-Z0-9]/g, '');
    const sanitizedLastName = (lastName || 'Candidate').replace(/[^a-zA-Z0-9]/g, '');
    const folderPath = `/Shared/Caregivers/${sanitizedFirstName}-${sanitizedLastName}`;
    
    // Generate date stamp in MM-DD-YYYY format
    const now = new Date();
    const dateStamp = `${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}-${now.getFullYear()}`;
    const fileName = `${sanitizedFirstName}-${sanitizedLastName}_AvatarInterview_${dateStamp}.webm`;

    const uploadResult = await uploadToDropbox(
      c.env,
      arrayBuffer,
      fileName,
      folderPath
    );

    // Update application record with recording URL
    await c.env.DB.prepare(`
      UPDATE applications 
      SET dropbox_recording_url = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).bind(uploadResult.url, applicationId).run();

    // Get full application data and send to Zapier
    const application = await c.env.DB.prepare(`
      SELECT * FROM applications WHERE id = ?
    `).bind(applicationId).first();

    if (application) {
      try {
        // Parse application data and calculate interview scores
        let parsedAppData: any = {};
        let scoringResult = null;
        
        try {
          parsedAppData = application.application_data ? JSON.parse(application.application_data as string) : {};
          
          // Calculate interview scores based on responses
          scoringResult = calculateInterviewScores(parsedAppData);
          
          // Save scores to database
          const scoresJSON = formatScoresForDB(scoringResult.scores);
          const notesText = scoringResult.notes.join('\n');
          
          await c.env.DB.prepare(`
            UPDATE applications 
            SET scores = ?,
                summary = ?,
                updated_at = datetime('now')
            WHERE id = ?
          `).bind(scoresJSON, notesText, applicationId).run();
          
          console.log('Avatar interview scored:', {
            overall: scoringResult.scores.overall,
            redFlags: scoringResult.redFlagsList.length
          });
        } catch (scoringError) {
          console.error('Failed to calculate avatar interview scores:', scoringError);
          // Continue even if scoring fails
        }
        
        const normalizedData = normalizeApplicationData({
          ...application,
          ...parsedAppData,
          dropboxRecordingUrl: uploadResult.url,
          // Include full scoring breakdown
          compassionAndEmpathy: scoringResult?.scores?.compassionAndEmpathy || 0,
          caregivingSkills: scoringResult?.scores?.caregivingSkills || 0,
          experienceScore: scoringResult?.scores?.experience || 0,
          educationAndCertifications: scoringResult?.scores?.educationAndCertifications || 0,
          workHistory: scoringResult?.scores?.workHistory || 0,
          redFlagsScore: scoringResult?.scores?.redFlags || 0,
          overallScore: scoringResult?.scores?.overall || 0,
          evaluationNotes: scoringResult?.notes || [],
          redFlags: scoringResult?.redFlagsList || []
        });
        
        // Upload JSON file to Dropbox
        let dropboxJsonUrl = '';
        if (c.env.DROPBOX_ACCESS_TOKEN) {
          try {
            // Generate date stamp in MM-DD-YYYY format
            const now = new Date();
            const dateStamp = `${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}-${now.getFullYear()}`;
            const jsonFileName = `${sanitizedFirstName}-${sanitizedLastName}_Application_${dateStamp}.json`;
            const jsonContent = JSON.stringify(normalizedData, null, 2);
            const jsonUploadResult = await uploadTextToDropbox(
              c.env,
              jsonContent,
              jsonFileName,
              folderPath
            );
            dropboxJsonUrl = jsonUploadResult.url;
            console.log('Avatar interview JSON uploaded to Dropbox:', dropboxJsonUrl);
          } catch (error) {
            console.error('Failed to upload avatar JSON to Dropbox:', error);
          }
        }
        
        // Add JSON URL to final data
        const finalData = {
          ...normalizedData,
          dropboxJsonUrl
        };
        
        await triggerWebhook(c.env as any, 'avatar_interview_completed', finalData);
        console.log('Avatar interview data sent to Zapier with Dropbox recording URL and scores');
        
        // Update pipeline stage to "interview1"
        if (application.applicant_id) {
          try {
            await completeInterview1(c.env, Number(application.applicant_id), 'avatar');
          } catch (pipelineError) {
            console.error('Pipeline update failed:', pipelineError);
          }
        }
      } catch (webhookError) {
        console.error('Webhook trigger error:', webhookError);
        // Don't fail the upload if webhook fails
      }
    }

    return c.json({
      success: true,
      recordingUrl: uploadResult.url,
      dropboxPath: uploadResult.path_lower
    });

  } catch (error: any) {
    console.error('Error uploading avatar recording:', error);
    return c.json({ 
      error: 'Failed to upload recording',
      details: error.message 
    }, 500);
  }
});

export default app;
