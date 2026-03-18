import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";

const app = new Hono<{ Bindings: Env }>();

const ArticleSchema = z.object({
  title: z.string(),
  slug: z.string(),
  category: z.string(),
  content: z.string(),
  tags: z.string().optional(),
  isPublished: z.boolean().default(true),
  metaDescription: z.string().optional()
});

// List all articles (public)
app.get("/kb/articles", async (c) => {
  try {
    const db = c.env.DB;
    const category = c.req.query("category");
    const search = c.req.query("search");
    
    let query = `
      SELECT 
        id, title, slug, category, tags, meta_description, 
        view_count, is_published, created_at, updated_at
      FROM kb_articles
      WHERE is_published = 1
    `;
    
    const params: any[] = [];
    
    if (category) {
      query += ` AND category = ?`;
      params.push(category);
    }
    
    if (search) {
      query += ` AND (title LIKE ? OR content LIKE ? OR tags LIKE ?)`;
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }
    
    query += ` ORDER BY view_count DESC, created_at DESC`;

    const stmt = params.length > 0 
      ? db.prepare(query).bind(...params)
      : db.prepare(query);

    const articles = await stmt.all();

    return c.json({
      articles: articles.results.map((a: any) => ({
        id: a.id,
        title: a.title,
        slug: a.slug,
        category: a.category,
        tags: a.tags ? a.tags.split(',') : [],
        metaDescription: a.meta_description,
        viewCount: a.view_count,
        createdAt: a.created_at,
        updatedAt: a.updated_at
      }))
    });
  } catch (error: any) {
    console.error("Error fetching articles:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Get single article by slug
app.get("/kb/articles/:slug", async (c) => {
  try {
    const slug = c.req.param("slug");
    const db = c.env.DB;

    const article = await db.prepare(`
      SELECT * FROM kb_articles WHERE slug = ? AND is_published = 1
    `).bind(slug).first();

    if (!article) {
      return c.json({ error: "Article not found" }, 404);
    }

    // Increment view count
    await db.prepare(`
      UPDATE kb_articles SET view_count = view_count + 1 WHERE id = ?
    `).bind(article.id).run();

    const tags = typeof article.tags === 'string' ? article.tags.split(',') : [];

    return c.json({
      article: {
        id: article.id,
        title: article.title,
        slug: article.slug,
        category: article.category,
        content: article.content,
        tags,
        metaDescription: article.meta_description,
        viewCount: Number(article.view_count) + 1,
        createdAt: article.created_at,
        updatedAt: article.updated_at
      }
    });
  } catch (error: any) {
    console.error("Error fetching article:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Get categories with article counts
app.get("/kb/categories", async (c) => {
  try {
    const db = c.env.DB;

    const categories = await db.prepare(`
      SELECT 
        category,
        COUNT(*) as count
      FROM kb_articles
      WHERE is_published = 1
      GROUP BY category
      ORDER BY count DESC
    `).all();

    return c.json({
      categories: categories.results.map((c: any) => ({
        name: c.category,
        count: c.count
      }))
    });
  } catch (error: any) {
    console.error("Error fetching categories:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Popular articles
app.get("/kb/popular", async (c) => {
  try {
    const db = c.env.DB;
    const limit = parseInt(c.req.query("limit") || "10");

    const articles = await db.prepare(`
      SELECT id, title, slug, category, view_count
      FROM kb_articles
      WHERE is_published = 1
      ORDER BY view_count DESC
      LIMIT ?
    `).bind(limit).all();

    return c.json({
      articles: articles.results.map((a: any) => ({
        id: a.id,
        title: a.title,
        slug: a.slug,
        category: a.category,
        viewCount: a.view_count
      }))
    });
  } catch (error: any) {
    console.error("Error fetching popular articles:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Admin: Create article
app.post("/kb/admin/articles", zValidator("json", ArticleSchema), async (c) => {
  try {
    const data = c.req.valid("json");
    const db = c.env.DB;

    const result = await db.prepare(`
      INSERT INTO kb_articles (
        title, slug, category, content, tags, meta_description, 
        is_published, view_count, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, 0, datetime('now'), datetime('now'))
    `).bind(
      data.title,
      data.slug,
      data.category,
      data.content,
      data.tags || null,
      data.metaDescription || null,
      data.isPublished ? 1 : 0
    ).run();

    return c.json({ 
      success: true, 
      articleId: result.meta.last_row_id 
    }, 201);
  } catch (error: any) {
    console.error("Error creating article:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Admin: Update article
app.put("/kb/admin/articles/:id", zValidator("json", ArticleSchema.partial()), async (c) => {
  try {
    const id = c.req.param("id");
    const data = c.req.valid("json");
    const db = c.env.DB;

    const updates: string[] = [];
    const values: any[] = [];

    if (data.title) {
      updates.push("title = ?");
      values.push(data.title);
    }
    if (data.slug) {
      updates.push("slug = ?");
      values.push(data.slug);
    }
    if (data.category) {
      updates.push("category = ?");
      values.push(data.category);
    }
    if (data.content) {
      updates.push("content = ?");
      values.push(data.content);
    }
    if (data.tags !== undefined) {
      updates.push("tags = ?");
      values.push(data.tags);
    }
    if (data.metaDescription !== undefined) {
      updates.push("meta_description = ?");
      values.push(data.metaDescription);
    }
    if (data.isPublished !== undefined) {
      updates.push("is_published = ?");
      values.push(data.isPublished ? 1 : 0);
    }

    updates.push("updated_at = datetime('now')");
    values.push(id);

    await db.prepare(`
      UPDATE kb_articles 
      SET ${updates.join(", ")}
      WHERE id = ?
    `).bind(...values).run();

    return c.json({ success: true });
  } catch (error: any) {
    console.error("Error updating article:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Admin: Delete article
app.delete("/kb/admin/articles/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const db = c.env.DB;

    await db.prepare("DELETE FROM kb_articles WHERE id = ?").bind(id).run();

    return c.json({ success: true });
  } catch (error: any) {
    console.error("Error deleting article:", error);
    return c.json({ error: error.message }, 500);
  }
});

export default app;
