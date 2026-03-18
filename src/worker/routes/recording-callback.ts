import { Hono } from 'hono';
import { downloadAndUploadToDropbox, uploadTextToDropbox } from '../services/dropbox-service';
import { sendSMS } from '../services/twilio-service';
import { triggerWebhook } from './webhooks';
import { normalizeApplicationData } from '../utils/data-normalizer';
import { calculateInterviewScores, formatScoresForDB } from '../services/interview-scoring';
import { completeInterview1 } from '../services/pipeline-manager';

interface Env {
  DB: D1Database;
  TWILIO_ACCOUNT_SID?: string;
  TWILIO_AUTH_TOKEN?: string;
  TWILIO_PHONE_NUMBER?: string;
  DROPBOX_ACCESS_TOKEN?: string;
}

const app = new Hono<{ Bindings: Env }>();

/**
 * Handle Twilio recording callback
 * Downloads recording, gets transcription, uploads both to Dropbox
 */
app.post('/recording-callback', async (c) => {
  try {
    const formData = await c.req.formData();
    const callSid = formData.get('CallSid') as string;
    const recordingSid = formData.get('RecordingSid') as string;
    const recordingUrl = formData.get('RecordingUrl') as string;
    const recordingDuration = formData.get('RecordingDuration') as string;
    const accountSid = c.env.TWILIO_ACCOUNT_SID;

    console.log('Recording callback received:', {
      callSid,
      recordingSid,
      recordingUrl,
      duration: recordingDuration
    });

    if (!callSid || !recordingSid || !recordingUrl) {
      console.error('Missing required recording data');
      return c.text('Missing data', 400);
    }

    // Look up candidate info from phone_interview_requests table
    let firstName = 'Unknown';
    let lastName = 'Candidate';
    
    const interviewRequest = await c.env.DB.prepare(`
      SELECT first_name, last_name, phone_number, email FROM phone_interview_requests WHERE call_sid = ?
    `).bind(callSid).first() as { first_name: string; last_name: string; phone_number: string; email: string } | null;
    
    if (interviewRequest) {
      firstName = interviewRequest.first_name || 'Unknown';
      lastName = interviewRequest.last_name || 'Candidate';
    }
    
    // Sanitize names for folder path (remove special characters)
    const sanitizedFirstName = firstName.replace(/[^a-zA-Z0-9]/g, '');
    const sanitizedLastName = lastName.replace(/[^a-zA-Z0-9]/g, '');
    const candidateFolder = `/Shared/Caregivers/${sanitizedFirstName}-${sanitizedLastName}`;

    // Construct full recording URL with auth
    const fullRecordingUrl = `https://api.twilio.com${recordingUrl}.mp3`;
    const authHeader = 'Basic ' + btoa(`${accountSid}:${c.env.TWILIO_AUTH_TOKEN}`);

    // Download recording from Twilio
    const recordingResponse = await fetch(fullRecordingUrl, {
      headers: {
        'Authorization': authHeader
      }
    });

    if (!recordingResponse.ok) {
      throw new Error(`Failed to download recording: ${recordingResponse.statusText}`);
    }

    // Generate date stamp in MM-DD-YYYY format
    const now = new Date();
    const dateStamp = `${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}-${now.getFullYear()}`;
    
    // Create normalized filename
    const normalizedFileName = `${sanitizedFirstName}-${sanitizedLastName}_PhoneInterview_${dateStamp}.mp3`;

    // Upload recording to Dropbox
    let dropboxRecordingUrl = '';
    if (c.env.DROPBOX_ACCESS_TOKEN) {
      try {
        const dropboxResult = await downloadAndUploadToDropbox(
          c.env,
          fullRecordingUrl,
          normalizedFileName,
          candidateFolder
        );
        dropboxRecordingUrl = dropboxResult.url;
        console.log('Recording uploaded to Dropbox:', dropboxRecordingUrl);
      } catch (error) {
        console.error('Failed to upload recording to Dropbox:', error);
      }
    }

    // Request transcription from Twilio
    try {
      const transcriptionResponse = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Recordings/${recordingSid}/Transcriptions.json`, {
        method: 'POST',
        headers: {
          'Authorization': authHeader,
          'Content-Type': 'application/x-www-form-urlencoded'
        }
      });

      if (transcriptionResponse.ok) {
        const transcriptionData = await transcriptionResponse.json() as any;
        console.log('Transcription requested:', transcriptionData.sid);
        
        // Poll for transcription completion (Twilio transcriptions can take a minute or two)
        // We'll save the transcription SID and handle it asynchronously
        // For now, schedule a follow-up check
        setTimeout(async () => {
          await checkAndSaveTranscription(c.env, accountSid, recordingSid, callSid, '', candidateFolder);
        }, 60000); // Check after 60 seconds
      }
    } catch (error) {
      console.error('Failed to request transcription:', error);
    }

    // Update application record with recording URLs
    await c.env.DB.prepare(`
      UPDATE applications 
      SET recording_url = ?,
          dropbox_recording_url = ?,
          call_sid = ?,
          call_duration = ?,
          updated_at = datetime('now')
      WHERE signature LIKE ? OR notes LIKE ?
    `).bind(
      fullRecordingUrl,
      dropboxRecordingUrl,
      callSid,
      parseInt(recordingDuration || '0'),
      `%${callSid}%`,
      `%${callSid}%`
    ).run();

    console.log('Application updated with recording URLs');

    // Trigger Zapier webhook immediately with phone interview data (don't wait for documents)
    const applicationData = await c.env.DB.prepare(`
      SELECT * FROM applications WHERE call_sid = ?
    `).bind(callSid).first();

    if (applicationData) {
      try {
        // Parse application data and calculate interview scores
        let parsedAppData: any = {};
        let scoringResult = null;
        
        try {
          parsedAppData = applicationData.application_data ? JSON.parse(applicationData.application_data as string) : {};
          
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
            WHERE call_sid = ?
          `).bind(scoresJSON, notesText, callSid).run();
          
          console.log('Interview scores calculated and saved:', {
            overall: scoringResult.scores.overall
          });
        } catch (scoringError) {
          console.error('Failed to calculate interview scores:', scoringError);
          // Continue even if scoring fails
        }
        
        const normalizedData = normalizeApplicationData({
          ...applicationData,
          ...parsedAppData,
          // Include recording URLs from what we just saved
          recordingUrl: fullRecordingUrl,
          dropboxRecordingUrl: dropboxRecordingUrl,
          // Transcript URLs will be null until transcription completes
          transcriptUrl: null,
          dropboxTranscriptUrl: null,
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
        await triggerWebhook(c.env as any, 'phone_interview_completed', normalizedData);
        console.log('Phone interview data sent to Zapier with recording URLs and scores');
        
        // Update pipeline stage to "interview1"
        if (applicationData && (applicationData as any).applicant_id) {
          try {
            await completeInterview1(c.env, Number((applicationData as any).applicant_id), 'phone');
          } catch (pipelineError) {
            console.error('Pipeline update failed:', pipelineError);
          }
        }
      } catch (webhookError) {
        console.error('Webhook trigger error:', webhookError);
        // Don't fail the callback if webhook fails
      }
    }

    // Generate upload token and send SMS with document upload link
    if (interviewRequest) {
      try {
        // Generate unique token
        const token = crypto.randomUUID();
        const expiresAt = new Date();
        expiresAt.setHours(expiresAt.getHours() + 72); // 72 hour expiration

        // Store token in database
        await c.env.DB.prepare(`
          INSERT INTO upload_tokens (
            token, call_sid, phone_number, first_name, last_name, email, expires_at, created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))
        `).bind(
          token,
          callSid,
          interviewRequest.phone_number,
          firstName,
          lastName,
          interviewRequest.email
        ).run();

        // Get base URL from request
        const baseUrl = new URL(c.req.url).origin;
        const uploadUrl = `${baseUrl}/upload/${token}`;

        // Send SMS with upload link
        const smsMessage = `Hi ${firstName}! Thanks for completing your interview with Visiting Angels. Please upload your required documents here: ${uploadUrl} (Link expires in 72 hours)`;
        
        await sendSMS(c.env, interviewRequest.phone_number, smsMessage);
        
        console.log('Document upload SMS sent to:', interviewRequest.phone_number);
      } catch (smsError) {
        console.error('Failed to send document upload SMS:', smsError);
        // Don't fail the entire callback if SMS fails
      }
    }

    return c.text('OK', 200);
  } catch (error) {
    console.error('Recording callback error:', error);
    return c.text('Error processing recording', 500);
  }
});

/**
 * Check if transcription is complete and save it
 */
async function checkAndSaveTranscription(
  env: Env,
  accountSid: string | undefined,
  recordingSid: string,
  callSid: string,
  _unusedFileName: string,
  candidateFolder: string
) {
  try {
    const authHeader = 'Basic ' + btoa(`${accountSid}:${env.TWILIO_AUTH_TOKEN}`);
    
    // Get transcriptions for this recording
    const response = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Recordings/${recordingSid}/Transcriptions.json`, {
      headers: {
        'Authorization': authHeader
      }
    });

    if (!response.ok) {
      console.error('Failed to fetch transcriptions');
      return;
    }

    const data = await response.json() as any;
    
    if (data.transcriptions && data.transcriptions.length > 0) {
      const transcription = data.transcriptions[0];
      
      if (transcription.status === 'completed') {
        const transcriptText = transcription.transcription_text;
        
        // Get candidate info for filename
        const interviewRequest = await env.DB.prepare(`
          SELECT first_name, last_name FROM phone_interview_requests WHERE call_sid = ?
        `).bind(callSid).first() as { first_name: string; last_name: string } | null;
        
        const firstName = (interviewRequest?.first_name || 'Unknown').replace(/[^a-zA-Z0-9]/g, '');
        const lastName = (interviewRequest?.last_name || 'Candidate').replace(/[^a-zA-Z0-9]/g, '');
        
        // Generate date stamp in MM-DD-YYYY format
        const now = new Date();
        const dateStamp = `${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}-${now.getFullYear()}`;
        const transcriptFileName = `${firstName}-${lastName}_PhoneInterview_Transcript_${dateStamp}.txt`;
        
        // Upload transcript to Dropbox
        let dropboxTranscriptUrl = '';
        if (env.DROPBOX_ACCESS_TOKEN) {
          try {
            const dropboxResult = await uploadTextToDropbox(
              env,
              transcriptText,
              transcriptFileName,
              candidateFolder
            );
            dropboxTranscriptUrl = dropboxResult.url;
            console.log('Transcript uploaded to Dropbox:', dropboxTranscriptUrl);
          } catch (error) {
            console.error('Failed to upload transcript to Dropbox:', error);
          }
        }

        // Update database with transcript URLs
        await env.DB.prepare(`
          UPDATE applications 
          SET transcript_url = ?,
              dropbox_transcript_url = ?,
              updated_at = datetime('now')
          WHERE call_sid = ?
        `).bind(
          `https://api.twilio.com${transcription.uri}`,
          dropboxTranscriptUrl,
          callSid
        ).run();

        console.log('Application updated with transcript URLs');
        
        // Send updated webhook with transcript URLs
        try {
          const updatedApplication = await env.DB.prepare(`
            SELECT * FROM applications WHERE call_sid = ?
          `).bind(callSid).first();
          
          if (updatedApplication) {
            // Parse application data for additional context
            let parsedAppData: any = {};
            let parsedScores: any = null;
            
            try {
              parsedAppData = updatedApplication.application_data ? JSON.parse(updatedApplication.application_data as string) : {};
              parsedScores = updatedApplication.scores ? JSON.parse(updatedApplication.scores as string) : null;
            } catch {
              // Continue with empty data
            }
            
            const summaryText = (updatedApplication as any).summary;
            const normalizedData = normalizeApplicationData({
              ...updatedApplication,
              ...parsedAppData,
              // Include all URLs (recording + transcript, both R2 and Dropbox)
              transcriptUrl: `https://api.twilio.com${transcription.uri}`,
              dropboxTranscriptUrl: dropboxTranscriptUrl,
              // Include full scoring breakdown
              compassionAndEmpathy: parsedScores?.compassionAndEmpathy || 0,
              caregivingSkills: parsedScores?.caregivingSkills || 0,
              experienceScore: parsedScores?.experience || 0,
              educationAndCertifications: parsedScores?.educationAndCertifications || 0,
              workHistory: parsedScores?.workHistory || 0,
              redFlagsScore: parsedScores?.redFlags || 0,
              overallScore: parsedScores?.overall || 0,
              evaluationNotes: summaryText ? String(summaryText).split('\n').filter((line: string) => !line.startsWith('RED FLAGS:')) : [],
              redFlags: summaryText ? String(summaryText).split('RED FLAGS:\n')[1]?.split('\n').filter((line: string) => line.trim()) || [] : []
            });
            
            // Upload JSON file to Dropbox
            let dropboxJsonUrl = '';
            if (env.DROPBOX_ACCESS_TOKEN) {
              try {
                // Generate date stamp in MM-DD-YYYY format
                const now = new Date();
                const dateStamp = `${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}-${now.getFullYear()}`;
                const jsonFileName = `${firstName}-${lastName}_Application_${dateStamp}.json`;
                const jsonContent = JSON.stringify(normalizedData, null, 2);
                const jsonUploadResult = await uploadTextToDropbox(
                  env,
                  jsonContent,
                  jsonFileName,
                  candidateFolder
                );
                dropboxJsonUrl = jsonUploadResult.url;
                console.log('Phone interview JSON uploaded to Dropbox:', dropboxJsonUrl);
              } catch (error) {
                console.error('Failed to upload phone interview JSON to Dropbox:', error);
              }
            }
            
            // Add JSON URL to final data
            const finalData = {
              ...normalizedData,
              dropboxJsonUrl
            };
            
            await triggerWebhook(env as any, 'phone_interview_transcript_ready', finalData);
            console.log('Transcript ready notification sent to Zapier with all URLs and scores');
          }
        } catch (webhookError) {
          console.error('Transcript webhook error:', webhookError);
        }
      } else if (transcription.status === 'in-progress') {
        // Try again in 30 seconds
        setTimeout(() => {
          checkAndSaveTranscription(env, accountSid, recordingSid, callSid, '', candidateFolder);
        }, 30000);
      }
    }
  } catch (error) {
    console.error('Error checking transcription:', error);
  }
}

export default app;
