import { Hono } from 'hono';
import { 
  updateApplicantStage, 
  updateScrapedCandidateStage,
  startBackgroundCheck,
  completeBackgroundCheck,
  completeInterview2,
  hireCandidate,
  rejectCandidate
} from '../services/pipeline-manager';

type Env = {
  DB: D1Database;
};

const app = new Hono<{ Bindings: Env }>();

// POST /api/pipeline/applicants/:id/stage - Update applicant pipeline stage
app.post('/applicants/:id/stage', async (c) => {
  try {
    const applicantId = parseInt(c.req.param('id'));
    const { stage, notes } = await c.req.json();
    
    const validStages = ['contacted', 'application', 'interview1', 'background_check', 'interview2', 'hired'];
    if (!validStages.includes(stage)) {
      return c.json({ error: 'Invalid stage' }, 400);
    }
    
    await updateApplicantStage(c.env, applicantId, stage, notes);
    
    return c.json({ success: true, message: `Applicant moved to ${stage}` });
  } catch (error) {
    console.error('Error updating pipeline stage:', error);
    return c.json({ error: 'Failed to update stage' }, 500);
  }
});

// POST /api/pipeline/candidates/:id/status - Update scraped candidate status
app.post('/candidates/:id/status', async (c) => {
  try {
    const candidateId = parseInt(c.req.param('id'));
    const { status } = await c.req.json();
    
    const validStatuses = ['new', 'contacted', 'application', 'interview1', 'background_check', 'interview2', 'hired', 'rejected'];
    if (!validStatuses.includes(status)) {
      return c.json({ error: 'Invalid status' }, 400);
    }
    
    await updateScrapedCandidateStage(c.env, candidateId, status);
    
    return c.json({ success: true, message: `Candidate status updated to ${status}` });
  } catch (error) {
    console.error('Error updating candidate status:', error);
    return c.json({ error: 'Failed to update status' }, 500);
  }
});

// POST /api/pipeline/applicants/:id/background-check/start - Start background check
app.post('/applicants/:id/background-check/start', async (c) => {
  try {
    const applicantId = parseInt(c.req.param('id'));
    await startBackgroundCheck(c.env, applicantId);
    
    return c.json({ success: true, message: 'Background check started' });
  } catch (error) {
    console.error('Error starting background check:', error);
    return c.json({ error: 'Failed to start background check' }, 500);
  }
});

// POST /api/pipeline/applicants/:id/background-check/complete - Complete background check
app.post('/applicants/:id/background-check/complete', async (c) => {
  try {
    const applicantId = parseInt(c.req.param('id'));
    const { result } = await c.req.json();
    
    if (!['pass', 'fail'].includes(result)) {
      return c.json({ error: 'Result must be "pass" or "fail"' }, 400);
    }
    
    await completeBackgroundCheck(c.env, applicantId, result);
    
    return c.json({ 
      success: true, 
      message: result === 'pass' ? 'Background check passed' : 'Candidate rejected due to failed background check' 
    });
  } catch (error) {
    console.error('Error completing background check:', error);
    return c.json({ error: 'Failed to complete background check' }, 500);
  }
});

// POST /api/pipeline/applicants/:id/interview2/complete - Complete interview 2
app.post('/applicants/:id/interview2/complete', async (c) => {
  try {
    const applicantId = parseInt(c.req.param('id'));
    await completeInterview2(c.env, applicantId);
    
    return c.json({ success: true, message: 'Interview 2 completed' });
  } catch (error) {
    console.error('Error completing interview 2:', error);
    return c.json({ error: 'Failed to complete interview 2' }, 500);
  }
});

// POST /api/pipeline/applicants/:id/hire - Mark candidate as hired
app.post('/applicants/:id/hire', async (c) => {
  try {
    const applicantId = parseInt(c.req.param('id'));
    await hireCandidate(c.env, applicantId);
    
    return c.json({ success: true, message: 'Candidate hired!' });
  } catch (error) {
    console.error('Error hiring candidate:', error);
    return c.json({ error: 'Failed to hire candidate' }, 500);
  }
});

// POST /api/pipeline/applicants/:id/reject - Reject a candidate
app.post('/applicants/:id/reject', async (c) => {
  try {
    const applicantId = parseInt(c.req.param('id'));
    const { reason } = await c.req.json();
    
    if (!reason) {
      return c.json({ error: 'Rejection reason is required' }, 400);
    }
    
    await rejectCandidate(c.env, applicantId, reason);
    
    return c.json({ success: true, message: 'Candidate rejected' });
  } catch (error) {
    console.error('Error rejecting candidate:', error);
    return c.json({ error: 'Failed to reject candidate' }, 500);
  }
});

// GET /api/pipeline/history/:applicantId - Get pipeline history for an applicant
app.get('/history/:applicantId', async (c) => {
  try {
    const applicantId = parseInt(c.req.param('applicantId'));
    
    const result = await c.env.DB.prepare(`
      SELECT * FROM pipeline_stage_history 
      WHERE applicant_id = ?
      ORDER BY created_at DESC
    `).bind(applicantId).all();
    
    return c.json({ history: result.results || [] });
  } catch (error) {
    console.error('Error fetching pipeline history:', error);
    return c.json({ error: 'Failed to fetch history' }, 500);
  }
});

export default app;
