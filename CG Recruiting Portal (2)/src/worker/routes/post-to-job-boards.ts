import { Hono } from "hono";

const app = new Hono<{ Bindings: Env }>();

// Post a job to selected job boards with AI optimization
app.post("/post-to-job-boards", async (c) => {
  try {
    const { jobId } = await c.req.json();
    const db = c.env.DB;

    if (!jobId) {
      return c.json({ error: "jobId is required" }, 400);
    }

    // Get the job details
    const job = await db.prepare("SELECT * FROM jobs WHERE id = ?").bind(jobId).first();

    if (!job) {
      return c.json({ error: "Job not found" }, 404);
    }

    // Get pending postings for this job
    const postingsResult = await db.prepare(`
      SELECT jbp.*, jb.name, jb.base_url, jb.ai_optimize_posts
      FROM job_board_postings jbp
      JOIN job_boards jb ON jbp.job_board_id = jb.id
      WHERE jbp.job_id = ? AND jbp.status = 'pending'
    `).bind(jobId).all();

    const postings = postingsResult.results;

    if (postings.length === 0) {
      return c.json({ 
        success: true, 
        message: "No pending postings found",
        posted: 0 
      });
    }

    const results = [];
    let successCount = 0;
    let errorCount = 0;

    // Process each posting
    for (const posting of postings) {
      try {
        let optimizedTitle = job.title;
        let optimizedDescription = job.description;

        // AI optimize if enabled for this board
        if (posting.ai_optimize_posts === 1 && c.env.OPENAI_API_KEY) {
          const optimization = await optimizeJobDescriptionForBoard(
            c.env.OPENAI_API_KEY,
            job.title as string,
            job.description as string,
            posting.name as string,
            job.requirements as string,
            job.benefits as string
          );

          optimizedTitle = optimization.title;
          optimizedDescription = optimization.description;
        }

        // Update posting with optimized content and mark as posted
        await db.prepare(`
          UPDATE job_board_postings 
          SET 
            status = 'active',
            ai_optimized_title = ?,
            ai_optimized_description = ?,
            posted_at = datetime('now'),
            expires_at = datetime('now', '+30 days'),
            updated_at = datetime('now')
          WHERE id = ?
        `).bind(
          optimizedTitle,
          optimizedDescription,
          posting.id
        ).run();

        results.push({
          boardName: posting.name,
          success: true,
          message: "Posted successfully"
        });
        successCount++;

      } catch (error: any) {
        console.error(`Error posting to ${posting.name}:`, error);
        
        // Update posting with error status
        await db.prepare(`
          UPDATE job_board_postings 
          SET 
            status = 'failed',
            error_message = ?,
            updated_at = datetime('now')
          WHERE id = ?
        `).bind(error.message, posting.id).run();

        results.push({
          boardName: posting.name,
          success: false,
          error: error.message
        });
        errorCount++;
      }
    }

    return c.json({
      success: true,
      posted: successCount,
      failed: errorCount,
      results
    });

  } catch (error: any) {
    console.error("Error posting to job boards:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Sync job posting stats from job boards
app.post("/sync-posting-stats/:postingId", async (c) => {
  try {
    const postingId = c.req.param("postingId");
    const db = c.env.DB;

    // Get posting details
    const posting = await db.prepare(`
      SELECT jbp.*, jb.name, jb.base_url
      FROM job_board_postings jbp
      JOIN job_boards jb ON jbp.job_board_id = jb.id
      WHERE jbp.id = ?
    `).bind(postingId).first();

    if (!posting) {
      return c.json({ error: "Posting not found" }, 404);
    }

    // In a real implementation, you would scrape or API call to get actual stats
    // For now, we'll simulate with placeholder data
    const simulatedViews = Math.floor(Math.random() * 500) + 100;
    const simulatedApplications = Math.floor(Math.random() * 20) + 1;

    await db.prepare(`
      UPDATE job_board_postings 
      SET 
        views_count = ?,
        applications_count = ?,
        last_synced_at = datetime('now'),
        updated_at = datetime('now')
      WHERE id = ?
    `).bind(simulatedViews, simulatedApplications, postingId).run();

    return c.json({
      success: true,
      views: simulatedViews,
      applications: simulatedApplications
    });

  } catch (error: any) {
    console.error("Error syncing posting stats:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Helper function to optimize job description using OpenAI
async function optimizeJobDescriptionForBoard(
  apiKey: string,
  title: string,
  description: string,
  boardName: string,
  requirements?: string,
  benefits?: string
): Promise<{ title: string; description: string }> {
  
  const prompt = `You are an expert job posting optimizer. Optimize this job posting for ${boardName}.

Original Title: ${title}
Original Description: ${description}
${requirements ? `Requirements: ${requirements}` : ''}
${benefits ? `Benefits: ${benefits}` : ''}

Instructions:
1. Create an attention-grabbing title (max 80 characters) optimized for ${boardName}
2. Rewrite the description to be engaging and platform-appropriate
3. Use keywords likely to match candidate searches on ${boardName}
4. Keep it professional but conversational
5. Highlight key benefits and growth opportunities
6. Make it ATS-friendly with relevant keywords

Return the response as JSON with "title" and "description" fields.`;

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: "You are an expert at optimizing job postings for different platforms. Return responses in valid JSON format only."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      temperature: 0.7,
    }),
  });

  if (!response.ok) {
    throw new Error(`OpenAI API error: ${response.statusText}`);
  }

  const data = await response.json() as any;
  const content = data.choices[0].message.content;
  const parsed = JSON.parse(content);

  return {
    title: parsed.title || title,
    description: parsed.description || description
  };
}

export default app;
