import { Hono } from 'hono';
import { Env } from '../types';
import { calculateInterviewScores, formatScoresForDB, parseScoresFromDB } from '../services/interview-scoring';

const app = new Hono<{ Bindings: Env }>();

/**
 * GET /api/interview-scoring/pending
 * Get all phone interviews that need scoring
 */
app.get('/pending', async (c) => {
  try {
    const applications = await c.env.DB.prepare(`
      SELECT 
        a.id,
        a.applicant_id,
        a.application_data,
        a.scores,
        a.recommendation,
        a.submitted_at,
        a.recording_url,
        a.transcript,
        ap.first_name,
        ap.last_name,
        ap.email,
        ap.phone
      FROM applications a
      LEFT JOIN applicants ap ON a.applicant_id = ap.id
      WHERE a.recording_url IS NOT NULL
        AND (a.scores IS NULL OR a.scores = '')
      ORDER BY a.submitted_at DESC
    `).all();

    const pending = applications.results.map((app: any) => {
      let parsedData: any = {};
      try {
        parsedData = app.application_data ? JSON.parse(app.application_data) : {};
      } catch {
        parsedData = {};
      }

      return {
        id: app.id,
        applicantId: app.applicant_id,
        firstName: app.first_name || parsedData.firstName || 'Unknown',
        lastName: app.last_name || parsedData.lastName || 'Unknown',
        email: app.email || parsedData.email || '',
        phone: app.phone || parsedData.phone || '',
        submittedAt: app.submitted_at,
        recordingUrl: app.recording_url,
        hasTranscript: !!app.transcript,
        applicationData: parsedData
      };
    });

    return c.json({ success: true, pending });
  } catch (error: any) {
    console.error('Error fetching pending scores:', error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

/**
 * GET /api/interview-scoring/completed
 * Get all scored interviews
 */
app.get('/completed', async (c) => {
  try {
    const applications = await c.env.DB.prepare(`
      SELECT 
        a.id,
        a.applicant_id,
        a.application_data,
        a.scores,
        a.recommendation,
        a.rejection_reason,
        a.submitted_at,
        a.recording_url,
        a.updated_at,
        ap.first_name,
        ap.last_name,
        ap.email,
        ap.phone
      FROM applications a
      LEFT JOIN applicants ap ON a.applicant_id = ap.id
      WHERE a.recording_url IS NOT NULL
        AND a.scores IS NOT NULL
        AND a.scores != ''
      ORDER BY a.updated_at DESC
    `).all();

    const completed = applications.results.map((app: any) => {
      let parsedData: any = {};
      let parsedScores: any = null;
      
      try {
        parsedData = app.application_data ? JSON.parse(app.application_data) : {};
      } catch {
        parsedData = {};
      }

      try {
        parsedScores = parseScoresFromDB(app.scores);
      } catch {
        parsedScores = null;
      }

      return {
        id: app.id,
        applicantId: app.applicant_id,
        firstName: app.first_name || parsedData.firstName || 'Unknown',
        lastName: app.last_name || parsedData.lastName || 'Unknown',
        email: app.email || parsedData.email || '',
        phone: app.phone || parsedData.phone || '',
        submittedAt: app.submitted_at,
        scoredAt: app.updated_at,
        scores: parsedScores,
        recommendation: app.recommendation,
        rejectionReason: app.rejection_reason,
        recordingUrl: app.recording_url
      };
    });

    return c.json({ success: true, completed });
  } catch (error: any) {
    console.error('Error fetching completed scores:', error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

/**
 * POST /api/interview-scoring/calculate/:id
 * Auto-calculate scores for an interview
 */
app.post('/calculate/:id', async (c) => {
  try {
    const id = parseInt(c.req.param('id'));

    // Get application data
    const app = await c.env.DB.prepare(`
      SELECT application_data FROM applications WHERE id = ?
    `).bind(id).first() as { application_data: string } | null;

    if (!app) {
      return c.json({ success: false, error: 'Application not found' }, 404);
    }

    let parsedData: any = {};
    try {
      parsedData = app.application_data ? JSON.parse(app.application_data) : {};
    } catch {
      parsedData = {};
    }

    // Calculate scores
    const scoringResult = calculateInterviewScores(parsedData);

    // Save to database
    const scoresJSON = formatScoresForDB(scoringResult.scores);
    const notesText = scoringResult.notes.join('\n');

    await c.env.DB.prepare(`
      UPDATE applications 
      SET scores = ?,
          summary = ?,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).bind(scoresJSON, notesText, id).run();

    return c.json({
      success: true,
      scores: scoringResult.scores,
      notes: scoringResult.notes
    });
  } catch (error: any) {
    console.error('Error calculating scores:', error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

/**
 * POST /api/interview-scoring/update/:id
 * Manually update scores and recommendation
 */
app.post('/update/:id', async (c) => {
  try {
    const id = parseInt(c.req.param('id'));
    const body = await c.req.json();

    const { scores, recommendation, notes } = body;

    if (!scores || !recommendation) {
      return c.json({ success: false, error: 'Missing required fields' }, 400);
    }

    const scoresJSON = formatScoresForDB(scores);

    await c.env.DB.prepare(`
      UPDATE applications 
      SET scores = ?,
          recommendation = ?,
          summary = ?,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).bind(scoresJSON, recommendation, notes || '', id).run();

    return c.json({ success: true });
  } catch (error: any) {
    console.error('Error updating scores:', error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

/**
 * GET /api/interview-scoring/:id
 * Get detailed scoring data for a specific interview
 */
app.get('/:id', async (c) => {
  try {
    const id = parseInt(c.req.param('id'));

    const app = await c.env.DB.prepare(`
      SELECT 
        a.*,
        ap.first_name,
        ap.last_name,
        ap.email,
        ap.phone
      FROM applications a
      LEFT JOIN applicants ap ON a.applicant_id = ap.id
      WHERE a.id = ?
    `).bind(id).first() as any;

    if (!app) {
      return c.json({ success: false, error: 'Application not found' }, 404);
    }

    let parsedData: any = {};
    let parsedScores: any = null;

    try {
      parsedData = app.application_data ? JSON.parse(app.application_data) : {};
    } catch {
      parsedData = {};
    }

    try {
      parsedScores = parseScoresFromDB(app.scores);
    } catch {
      parsedScores = null;
    }

    return c.json({
      success: true,
      application: {
        id: app.id,
        applicantId: app.applicant_id,
        firstName: app.first_name || parsedData.firstName || 'Unknown',
        lastName: app.last_name || parsedData.lastName || 'Unknown',
        email: app.email || parsedData.email || '',
        phone: app.phone || parsedData.phone || '',
        submittedAt: app.submitted_at,
        recordingUrl: app.recording_url,
        transcriptUrl: app.transcript_url,
        transcript: app.transcript,
        callDuration: app.call_duration,
        scores: parsedScores,
        recommendation: app.recommendation,
        summary: app.summary,
        applicationData: parsedData
      }
    });
  } catch (error: any) {
    console.error('Error fetching interview:', error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

export default app;
