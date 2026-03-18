import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";

const app = new Hono<{ Bindings: Env }>();

const CreateJobSchema = z.object({
  title: z.string(),
  description: z.string().optional(),
  jobType: z.string().optional(),
  payRateMin: z.string().optional(),
  payRateMax: z.string().optional(),
  payPeriod: z.string().optional(),
  benefits: z.string().optional(),
  location: z.string().optional(),
  requirements: z.string().optional(),
  status: z.enum(['draft', 'active', 'paused', 'expired']).default('draft'),
  expiresAt: z.string().optional(),
  autoRefreshEnabled: z.boolean().default(false),
  refreshFrequencyDays: z.number().default(30),
  imageUrls: z.string().optional(),
  competitorAnalysis: z.string().optional(),
  postingUrls: z.string().optional(),
  selectedBoardIds: z.array(z.number()).optional()
});

const UpdateJobSchema = CreateJobSchema.partial();

// Get all jobs
app.get("/jobs", async (c) => {
  try {
    const db = c.env.DB;
    const status = c.req.query("status");

    let query = "SELECT * FROM jobs WHERE 1=1";
    const bindings: any[] = [];

    if (status) {
      query += " AND status = ?";
      bindings.push(status);
    }

    query += " ORDER BY created_at DESC";

    const result = await db.prepare(query).bind(...bindings).all();

    // Get applicant counts for each job
    const jobsWithCounts = await Promise.all(
      result.results.map(async (job: any) => {
        const count = await db.prepare(
          "SELECT COUNT(*) as count FROM job_applications WHERE job_id = ?"
        ).bind(job.id).first();

        return {
          id: job.id,
          title: job.title,
          description: job.description,
          jobType: job.job_type,
          payRateMin: job.pay_rate_min,
          payRateMax: job.pay_rate_max,
          payPeriod: job.pay_period,
          benefits: job.benefits,
          location: job.location,
          requirements: job.requirements,
          status: job.status,
          postedAt: job.posted_at,
          expiresAt: job.expires_at,
          autoRefreshEnabled: job.auto_refresh_enabled === 1,
          refreshFrequencyDays: job.refresh_frequency_days,
          lastRefreshedAt: job.last_refreshed_at,
          imageUrls: job.image_urls,
          competitorAnalysis: job.competitor_analysis,
          postingUrls: job.posting_urls,
          createdAt: job.created_at,
          updatedAt: job.updated_at,
          applicantCount: count?.count || 0
        };
      })
    );

    return c.json({ jobs: jobsWithCounts });

  } catch (error: any) {
    console.error("Error fetching jobs:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Get single job
app.get("/jobs/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const db = c.env.DB;

    const job = await db.prepare("SELECT * FROM jobs WHERE id = ?").bind(id).first();

    if (!job) {
      return c.json({ error: "Job not found" }, 404);
    }

    // Get applicant count
    const applicantCount = await db.prepare(
      "SELECT COUNT(*) as count FROM job_applications WHERE job_id = ?"
    ).bind(id).first();

    return c.json({
      job: {
        id: job.id,
        title: job.title,
        description: job.description,
        jobType: job.job_type,
        payRateMin: job.pay_rate_min,
        payRateMax: job.pay_rate_max,
        payPeriod: job.pay_period,
        benefits: job.benefits,
        location: job.location,
        requirements: job.requirements,
        status: job.status,
        postedAt: job.posted_at,
        expiresAt: job.expires_at,
        autoRefreshEnabled: job.auto_refresh_enabled === 1,
        refreshFrequencyDays: job.refresh_frequency_days,
        lastRefreshedAt: job.last_refreshed_at,
        imageUrls: job.image_urls,
        competitorAnalysis: job.competitor_analysis,
        postingUrls: job.posting_urls,
        createdAt: job.created_at,
        updatedAt: job.updated_at,
        applicantCount: applicantCount?.count || 0
      }
    });

  } catch (error: any) {
    console.error("Error fetching job:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Create job
app.post("/jobs", zValidator("json", CreateJobSchema), async (c) => {
  try {
    const data = c.req.valid("json");
    const db = c.env.DB;

    const result = await db.prepare(`
      INSERT INTO jobs (
        title, description, job_type, pay_rate_min, pay_rate_max, pay_period,
        benefits, location, requirements, status, expires_at,
        auto_refresh_enabled, refresh_frequency_days, image_urls,
        competitor_analysis, posting_urls,
        created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))
    `).bind(
      data.title,
      data.description || null,
      data.jobType || null,
      data.payRateMin || null,
      data.payRateMax || null,
      data.payPeriod || null,
      data.benefits || null,
      data.location || null,
      data.requirements || null,
      data.status,
      data.expiresAt || null,
      data.autoRefreshEnabled ? 1 : 0,
      data.refreshFrequencyDays,
      data.imageUrls || null,
      data.competitorAnalysis || null,
      data.postingUrls || null
    ).run();

    const jobId = result.meta.last_row_id;

    // If status is active, set posted_at
    if (data.status === 'active') {
      await db.prepare(
        "UPDATE jobs SET posted_at = datetime('now') WHERE id = ?"
      ).bind(jobId).run();
    }

    // Sync job board postings if boards were selected
    if (data.selectedBoardIds && data.selectedBoardIds.length > 0) {
      for (const boardId of data.selectedBoardIds) {
        await db.prepare(`
          INSERT INTO job_board_postings (
            job_id, job_board_id, status, created_at, updated_at
          ) VALUES (?, ?, 'pending', datetime('now'), datetime('now'))
        `).bind(jobId, boardId).run();
      }
    }

    return c.json({
      success: true,
      jobId,
      message: "Job created successfully"
    }, 201);

  } catch (error: any) {
    console.error("Error creating job:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Update job
app.put("/jobs/:id", zValidator("json", UpdateJobSchema), async (c) => {
  try {
    const id = c.req.param("id");
    const data = c.req.valid("json");
    const db = c.env.DB;

    const updates: string[] = [];
    const bindings: any[] = [];

    if (data.title !== undefined) {
      updates.push("title = ?");
      bindings.push(data.title);
    }

    if (data.description !== undefined) {
      updates.push("description = ?");
      bindings.push(data.description);
    }

    if (data.jobType !== undefined) {
      updates.push("job_type = ?");
      bindings.push(data.jobType);
    }

    if (data.payRateMin !== undefined) {
      updates.push("pay_rate_min = ?");
      bindings.push(data.payRateMin);
    }

    if (data.payRateMax !== undefined) {
      updates.push("pay_rate_max = ?");
      bindings.push(data.payRateMax);
    }

    if (data.payPeriod !== undefined) {
      updates.push("pay_period = ?");
      bindings.push(data.payPeriod);
    }

    if (data.benefits !== undefined) {
      updates.push("benefits = ?");
      bindings.push(data.benefits);
    }

    if (data.location !== undefined) {
      updates.push("location = ?");
      bindings.push(data.location);
    }

    if (data.requirements !== undefined) {
      updates.push("requirements = ?");
      bindings.push(data.requirements);
    }

    if (data.status !== undefined) {
      updates.push("status = ?");
      bindings.push(data.status);
      
      // If changing to active and not already posted, set posted_at
      if (data.status === 'active') {
        updates.push("posted_at = COALESCE(posted_at, datetime('now'))");
      }
    }

    if (data.expiresAt !== undefined) {
      updates.push("expires_at = ?");
      bindings.push(data.expiresAt);
    }

    if (data.autoRefreshEnabled !== undefined) {
      updates.push("auto_refresh_enabled = ?");
      bindings.push(data.autoRefreshEnabled ? 1 : 0);
    }

    if (data.refreshFrequencyDays !== undefined) {
      updates.push("refresh_frequency_days = ?");
      bindings.push(data.refreshFrequencyDays);
    }

    if (data.imageUrls !== undefined) {
      updates.push("image_urls = ?");
      bindings.push(data.imageUrls);
    }

    if (data.competitorAnalysis !== undefined) {
      updates.push("competitor_analysis = ?");
      bindings.push(data.competitorAnalysis);
    }

    if (data.postingUrls !== undefined) {
      updates.push("posting_urls = ?");
      bindings.push(data.postingUrls);
    }

    updates.push("updated_at = datetime('now')");
    bindings.push(id);

    await db.prepare(
      `UPDATE jobs SET ${updates.join(', ')} WHERE id = ?`
    ).bind(...bindings).run();

    // Sync job board postings if boards were selected
    if (data.selectedBoardIds !== undefined) {
      // Get existing postings
      const existing = await db.prepare(`
        SELECT job_board_id FROM job_board_postings WHERE job_id = ?
      `).bind(id).all();

      const existingBoardIds = existing.results.map((r: any) => r.job_board_id);

      // Add new postings
      const toAdd = data.selectedBoardIds.filter(boardId => !existingBoardIds.includes(boardId));
      for (const boardId of toAdd) {
        await db.prepare(`
          INSERT INTO job_board_postings (
            job_id, job_board_id, status, created_at, updated_at
          ) VALUES (?, ?, 'pending', datetime('now'), datetime('now'))
        `).bind(id, boardId).run();
      }

      // Remove deselected postings (only if status is pending or draft)
      const toRemove = existingBoardIds.filter(boardId => !data.selectedBoardIds!.includes(boardId));
      for (const boardId of toRemove) {
        await db.prepare(`
          DELETE FROM job_board_postings 
          WHERE job_id = ? AND job_board_id = ? AND status IN ('pending', 'draft')
        `).bind(id, boardId).run();
      }
    }

    return c.json({
      success: true,
      message: "Job updated successfully"
    });

  } catch (error: any) {
    console.error("Error updating job:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Delete job
app.delete("/jobs/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const db = c.env.DB;

    // Check if job has applications
    const applicantCount = await db.prepare(
      "SELECT COUNT(*) as count FROM job_applications WHERE job_id = ?"
    ).bind(id).first();

    if (applicantCount && (applicantCount.count as number) > 0) {
      return c.json({
        error: "Cannot delete job with existing applications. Please archive it instead."
      }, 400);
    }

    await db.prepare("DELETE FROM jobs WHERE id = ?").bind(id).run();

    return c.json({
      success: true,
      message: "Job deleted successfully"
    });

  } catch (error: any) {
    console.error("Error deleting job:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Refresh job posting (update posted_at and expires_at)
app.post("/jobs/:id/refresh", async (c) => {
  try {
    const id = c.req.param("id");
    const db = c.env.DB;

    const job = await db.prepare("SELECT * FROM jobs WHERE id = ?").bind(id).first();

    if (!job) {
      return c.json({ error: "Job not found" }, 404);
    }

    // Calculate new expiry date based on refresh frequency
    const refreshDays = job.refresh_frequency_days || 30;
    
    await db.prepare(`
      UPDATE jobs 
      SET posted_at = datetime('now'),
          last_refreshed_at = datetime('now'),
          expires_at = datetime('now', '+' || ? || ' days'),
          updated_at = datetime('now')
      WHERE id = ?
    `).bind(refreshDays, id).run();

    return c.json({
      success: true,
      message: "Job refreshed successfully"
    });

  } catch (error: any) {
    console.error("Error refreshing job:", error);
    return c.json({ error: error.message }, 500);
  }
});

export default app;
