import { Hono } from "hono";
import Firecrawl from "@mendable/firecrawl-js";

const app = new Hono<{ Bindings: Env }>();

// MyCNAJobs employer portal URLs
const MYCNAJOBS_URLS = {
  login: "https://www.mycnajobs.com/login/",
  employerDashboard: "https://www.mycnajobs.com/employer/dashboard/",
  postJob: "https://www.mycnajobs.com/employer/post-job/",
  manageJobs: "https://www.mycnajobs.com/employer/manage-jobs/",
};

// Test login and explore employer dashboard
app.post("/test-employer-login", async (c) => {
  try {
    const firecrawlApiKey = c.env.FIRECRAWL_API_KEY;
    const email = c.env.MYCNAJOBS_EMAIL;
    const password = c.env.MYCNAJOBS_PASSWORD;

    if (!firecrawlApiKey) {
      return c.json({ error: "FIRECRAWL_API_KEY not configured" }, 400);
    }
    if (!email || !password) {
      return c.json({ error: "MyCNAJobs credentials not configured" }, 400);
    }

    const firecrawl = new Firecrawl({ apiKey: firecrawlApiKey });

    console.log("Testing MyCNAJobs employer login...");

    // Login and capture the dashboard
    const result = await firecrawl.scrape(MYCNAJOBS_URLS.login, {
      formats: ["markdown", { type: "screenshot", fullPage: true }],
      timeout: 90000,
      waitFor: 3000,
      actions: [
        // Wait for page to fully load
        { type: "wait", milliseconds: 2000 },
        
        // Fill email
        { type: "write", selector: "input[name='email'], input[type='email'], #email, .email-input", text: email },
        { type: "wait", milliseconds: 500 },
        
        // Fill password
        { type: "write", selector: "input[name='password'], input[type='password'], #password, .password-input", text: password },
        { type: "wait", milliseconds: 500 },
        
        // Screenshot before submit
        { type: "screenshot", fullPage: false },
        
        // Submit login
        { type: "click", selector: "button[type='submit'], input[type='submit'], .login-btn, .submit-btn" },
        
        // Wait for redirect
        { type: "wait", milliseconds: 5000 },
        
        // Screenshot after login
        { type: "screenshot", fullPage: true },
      ],
    });

    return c.json({
      success: true,
      message: "Login test complete",
      pageContent: result.markdown?.substring(0, 2000),
      screenshots: result.actions?.screenshots || [],
      metadata: result.metadata,
    });

  } catch (error: any) {
    console.error("Error testing MyCNAJobs login:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Explore the post job page structure
app.post("/explore-post-job-page", async (c) => {
  try {
    const firecrawlApiKey = c.env.FIRECRAWL_API_KEY;
    const email = c.env.MYCNAJOBS_EMAIL;
    const password = c.env.MYCNAJOBS_PASSWORD;

    if (!firecrawlApiKey || !email || !password) {
      return c.json({ error: "Required credentials not configured" }, 400);
    }

    const firecrawl = new Firecrawl({ apiKey: firecrawlApiKey });

    console.log("Exploring MyCNAJobs post job page...");

    // Login then navigate to post job page
    const result = await firecrawl.scrape(MYCNAJOBS_URLS.login, {
      formats: ["markdown", "html", { type: "screenshot", fullPage: true }],
      timeout: 120000,
      waitFor: 3000,
      actions: [
        // Login sequence
        { type: "wait", milliseconds: 2000 },
        { type: "write", selector: "input[name='email'], input[type='email']", text: email },
        { type: "wait", milliseconds: 300 },
        { type: "write", selector: "input[name='password'], input[type='password']", text: password },
        { type: "wait", milliseconds: 300 },
        { type: "click", selector: "button[type='submit'], input[type='submit']" },
        { type: "wait", milliseconds: 5000 },
        
        // Screenshot dashboard
        { type: "screenshot", fullPage: true },
      ],
    });

    // Extract form fields from HTML if available
    const formFields: string[] = [];
    const html = result.html || "";
    
    // Find input fields
    const inputRegex = /<input[^>]*name=["']([^"']+)["'][^>]*>/gi;
    let match;
    while ((match = inputRegex.exec(html)) !== null) {
      formFields.push(`input: ${match[1]}`);
    }
    
    // Find textareas
    const textareaRegex = /<textarea[^>]*name=["']([^"']+)["'][^>]*>/gi;
    while ((match = textareaRegex.exec(html)) !== null) {
      formFields.push(`textarea: ${match[1]}`);
    }
    
    // Find selects
    const selectRegex = /<select[^>]*name=["']([^"']+)["'][^>]*>/gi;
    while ((match = selectRegex.exec(html)) !== null) {
      formFields.push(`select: ${match[1]}`);
    }

    return c.json({
      success: true,
      message: "Post job page exploration complete",
      pageContent: result.markdown?.substring(0, 3000),
      formFields: [...new Set(formFields)],
      screenshots: result.actions?.screenshots || [],
      currentUrl: result.metadata?.sourceURL,
    });

  } catch (error: any) {
    console.error("Error exploring post job page:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Post a job to MyCNAJobs
app.post("/post-job", async (c) => {
  try {
    const { jobId } = await c.req.json();
    const db = c.env.DB;
    const firecrawlApiKey = c.env.FIRECRAWL_API_KEY;
    const email = c.env.MYCNAJOBS_EMAIL;
    const password = c.env.MYCNAJOBS_PASSWORD;

    if (!jobId) {
      return c.json({ error: "jobId is required" }, 400);
    }

    if (!firecrawlApiKey || !email || !password) {
      return c.json({ error: "Required credentials not configured" }, 400);
    }

    // Get job details
    const job = await db.prepare("SELECT * FROM jobs WHERE id = ?").bind(jobId).first();
    if (!job) {
      return c.json({ error: "Job not found" }, 404);
    }

    const firecrawl = new Firecrawl({ apiKey: firecrawlApiKey });

    console.log(`Posting job "${job.title}" to MyCNAJobs...`);

    // Build the job posting actions
    const result = await firecrawl.scrape(MYCNAJOBS_URLS.login, {
      formats: ["markdown", { type: "screenshot", fullPage: true }],
      timeout: 180000, // 3 minute timeout for full flow
      waitFor: 3000,
      actions: [
        // Step 1: Login
        { type: "wait", milliseconds: 2000 },
        { type: "write", selector: "input[name='email'], input[type='email']", text: email },
        { type: "wait", milliseconds: 300 },
        { type: "write", selector: "input[name='password'], input[type='password']", text: password },
        { type: "wait", milliseconds: 300 },
        { type: "click", selector: "button[type='submit'], input[type='submit']" },
        { type: "wait", milliseconds: 5000 },
        
        // Screenshot after login
        { type: "screenshot", fullPage: false },
        
        // Step 2: Navigate to post job (look for post job link)
        { type: "click", selector: "a[href*='post-job'], a[href*='post_job'], .post-job-btn, a:contains('Post')" },
        { type: "wait", milliseconds: 3000 },
        
        // Screenshot post job form
        { type: "screenshot", fullPage: true },
        
        // Step 3: Fill job details
        // Job title
        { type: "write", selector: "input[name='title'], input[name='job_title'], #job_title, #title", text: job.title as string },
        { type: "wait", milliseconds: 300 },
        
        // Job description
        { type: "write", selector: "textarea[name='description'], textarea[name='job_description'], #description, #job_description", text: job.description as string },
        { type: "wait", milliseconds: 300 },
        
        // Location (if field exists)
        { type: "write", selector: "input[name='location'], input[name='city'], #location, #city", text: (job.location as string) || "" },
        { type: "wait", milliseconds: 300 },
        
        // Salary/Pay (if field exists)
        { type: "write", selector: "input[name='salary'], input[name='pay'], input[name='wage'], #salary, #pay", text: (job.salary_range as string) || "" },
        { type: "wait", milliseconds: 300 },
        
        // Screenshot filled form
        { type: "screenshot", fullPage: true },
        
        // Note: Not clicking submit automatically - let's verify the form first
      ],
    });

    // Update job board posting record
    await db.prepare(`
      INSERT INTO job_board_postings (job_id, job_board_id, status, created_at, updated_at)
      SELECT ?, id, 'pending_review', datetime('now'), datetime('now')
      FROM job_boards WHERE name = 'MyCNAJobs'
      ON CONFLICT(job_id, job_board_id) DO UPDATE SET
        status = 'pending_review',
        updated_at = datetime('now')
    `).bind(jobId).run();

    return c.json({
      success: true,
      message: "Job form prepared - review screenshots before final submission",
      jobTitle: job.title,
      screenshots: result.actions?.screenshots || [],
      pageContent: result.markdown?.substring(0, 2000),
      note: "Submit endpoint will complete the posting after review"
    });

  } catch (error: any) {
    console.error("Error posting job to MyCNAJobs:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Complete job submission (after review)
app.post("/submit-job", async (c) => {
  try {
    const { jobId, confirmed } = await c.req.json();
    const db = c.env.DB;
    const firecrawlApiKey = c.env.FIRECRAWL_API_KEY;
    const email = c.env.MYCNAJOBS_EMAIL;
    const password = c.env.MYCNAJOBS_PASSWORD;

    if (!jobId || !confirmed) {
      return c.json({ error: "jobId and confirmed=true are required" }, 400);
    }

    if (!firecrawlApiKey || !email || !password) {
      return c.json({ error: "Required credentials not configured" }, 400);
    }

    // Get job details
    const job = await db.prepare("SELECT * FROM jobs WHERE id = ?").bind(jobId).first();
    if (!job) {
      return c.json({ error: "Job not found" }, 404);
    }

    const firecrawl = new Firecrawl({ apiKey: firecrawlApiKey });

    console.log(`Submitting job "${job.title}" to MyCNAJobs...`);

    // Full posting flow including submit
    const result = await firecrawl.scrape(MYCNAJOBS_URLS.login, {
      formats: ["markdown", { type: "screenshot", fullPage: true }],
      timeout: 180000,
      waitFor: 3000,
      actions: [
        // Login
        { type: "wait", milliseconds: 2000 },
        { type: "write", selector: "input[name='email'], input[type='email']", text: email },
        { type: "wait", milliseconds: 300 },
        { type: "write", selector: "input[name='password'], input[type='password']", text: password },
        { type: "wait", milliseconds: 300 },
        { type: "click", selector: "button[type='submit'], input[type='submit']" },
        { type: "wait", milliseconds: 5000 },
        
        // Navigate to post job
        { type: "click", selector: "a[href*='post-job'], a[href*='post_job'], .post-job-btn" },
        { type: "wait", milliseconds: 3000 },
        
        // Fill form
        { type: "write", selector: "input[name='title'], input[name='job_title'], #job_title, #title", text: job.title as string },
        { type: "wait", milliseconds: 300 },
        { type: "write", selector: "textarea[name='description'], textarea[name='job_description'], #description", text: job.description as string },
        { type: "wait", milliseconds: 300 },
        { type: "write", selector: "input[name='location'], input[name='city'], #location", text: (job.location as string) || "" },
        { type: "wait", milliseconds: 300 },
        
        // Submit the form
        { type: "click", selector: "button[type='submit'], input[type='submit'], .submit-btn, .post-btn" },
        { type: "wait", milliseconds: 5000 },
        
        // Screenshot confirmation
        { type: "screenshot", fullPage: true },
      ],
    });

    // Check if posting was successful
    const pageContent = result.markdown || "";
    const isSuccess = pageContent.toLowerCase().includes("success") || 
                      pageContent.toLowerCase().includes("posted") ||
                      pageContent.toLowerCase().includes("thank you") ||
                      pageContent.toLowerCase().includes("confirmation");

    // Update posting record
    await db.prepare(`
      UPDATE job_board_postings 
      SET 
        status = ?,
        posted_at = CASE WHEN ? THEN datetime('now') ELSE posted_at END,
        expires_at = CASE WHEN ? THEN datetime('now', '+30 days') ELSE expires_at END,
        updated_at = datetime('now')
      WHERE job_id = ? AND job_board_id = (SELECT id FROM job_boards WHERE name = 'MyCNAJobs')
    `).bind(
      isSuccess ? 'active' : 'pending_review',
      isSuccess ? 1 : 0,
      isSuccess ? 1 : 0,
      jobId
    ).run();

    return c.json({
      success: isSuccess,
      message: isSuccess ? "Job posted successfully to MyCNAJobs" : "Posting may have failed - please verify on MyCNAJobs",
      screenshots: result.actions?.screenshots || [],
      pageContent: result.markdown?.substring(0, 2000),
    });

  } catch (error: any) {
    console.error("Error submitting job to MyCNAJobs:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Get posting status for a job
app.get("/posting-status/:jobId", async (c) => {
  try {
    const jobId = c.req.param("jobId");
    const db = c.env.DB;

    const posting = await db.prepare(`
      SELECT jbp.*, jb.name as board_name
      FROM job_board_postings jbp
      JOIN job_boards jb ON jbp.job_board_id = jb.id
      WHERE jbp.job_id = ? AND jb.name = 'MyCNAJobs'
    `).bind(jobId).first();

    if (!posting) {
      return c.json({ 
        success: true,
        posting: null,
        message: "No MyCNAJobs posting found for this job"
      });
    }

    return c.json({
      success: true,
      posting: {
        id: posting.id,
        status: posting.status,
        postedAt: posting.posted_at,
        expiresAt: posting.expires_at,
        viewsCount: posting.views_count,
        applicationsCount: posting.applications_count,
        lastSyncedAt: posting.last_synced_at,
      }
    });

  } catch (error: any) {
    console.error("Error getting posting status:", error);
    return c.json({ error: error.message }, 500);
  }
});

export default app;
