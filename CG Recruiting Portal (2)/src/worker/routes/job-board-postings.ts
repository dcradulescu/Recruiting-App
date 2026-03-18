import { Hono } from "hono";

const app = new Hono<{ Bindings: Env }>();

// Get postings for a job
app.get("/job-board-postings", async (c) => {
  try {
    const jobId = c.req.query("job_id");
    const db = c.env.DB;

    if (!jobId) {
      return c.json({ error: "job_id is required" }, 400);
    }

    const result = await db.prepare(`
      SELECT 
        jbp.*,
        jb.name as job_board_name
      FROM job_board_postings jbp
      LEFT JOIN job_boards jb ON jbp.job_board_id = jb.id
      WHERE jbp.job_id = ?
      ORDER BY jbp.created_at DESC
    `).bind(jobId).all();

    const postings = result.results.map((p: any) => ({
      id: p.id,
      jobId: p.job_id,
      jobBoardId: p.job_board_id,
      jobBoardName: p.job_board_name,
      status: p.status,
      externalJobId: p.external_job_id,
      postedAt: p.posted_at,
      expiresAt: p.expires_at,
      viewsCount: p.views_count,
      applicationsCount: p.applications_count,
      lastSyncedAt: p.last_synced_at,
      aiOptimizedTitle: p.ai_optimized_title,
      aiOptimizedDescription: p.ai_optimized_description,
      errorMessage: p.error_message,
      createdAt: p.created_at,
      updatedAt: p.updated_at
    }));

    return c.json({ postings });

  } catch (error: any) {
    console.error("Error fetching job board postings:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Create or update job board postings for a job
app.post("/job-board-postings/sync", async (c) => {
  try {
    const { jobId, boardIds } = await c.req.json();
    const db = c.env.DB;

    if (!jobId || !Array.isArray(boardIds)) {
      return c.json({ error: "jobId and boardIds array are required" }, 400);
    }

    // Get existing postings
    const existing = await db.prepare(`
      SELECT job_board_id FROM job_board_postings WHERE job_id = ?
    `).bind(jobId).all();

    const existingBoardIds = existing.results.map((r: any) => r.job_board_id);

    // Add new postings
    const toAdd = boardIds.filter(id => !existingBoardIds.includes(id));
    for (const boardId of toAdd) {
      await db.prepare(`
        INSERT INTO job_board_postings (
          job_id, job_board_id, status, created_at, updated_at
        ) VALUES (?, ?, 'pending', datetime('now'), datetime('now'))
      `).bind(jobId, boardId).run();
    }

    // Remove deselected postings (only if status is pending or draft)
    const toRemove = existingBoardIds.filter(id => !boardIds.includes(id));
    for (const boardId of toRemove) {
      await db.prepare(`
        DELETE FROM job_board_postings 
        WHERE job_id = ? AND job_board_id = ? AND status IN ('pending', 'draft')
      `).bind(jobId, boardId).run();
    }

    return c.json({
      success: true,
      added: toAdd.length,
      removed: toRemove.length,
      message: "Job board postings synced successfully"
    });

  } catch (error: any) {
    console.error("Error syncing job board postings:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Delete a posting
app.delete("/job-board-postings/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const db = c.env.DB;

    await db.prepare("DELETE FROM job_board_postings WHERE id = ?").bind(id).run();

    return c.json({
      success: true,
      message: "Posting deleted successfully"
    });

  } catch (error: any) {
    console.error("Error deleting posting:", error);
    return c.json({ error: error.message }, 500);
  }
});

export default app;
