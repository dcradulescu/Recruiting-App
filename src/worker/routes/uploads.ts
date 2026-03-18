import { Hono } from "hono";

const app = new Hono<{ Bindings: Env }>();

// Upload image
app.post("/uploads/images", async (c) => {
  try {
    const formData = await c.req.formData();
    const file = formData.get("file") as File;
    const category = formData.get("category") as string || "general";

    if (!file) {
      return c.json({ error: "No file provided" }, 400);
    }

    // Validate file type
    const validTypes = ["image/jpeg", "image/jpg", "image/png", "image/gif", "image/webp"];
    if (!validTypes.includes(file.type)) {
      return c.json({ error: "Invalid file type. Only JPEG, PNG, GIF, and WebP images are allowed." }, 400);
    }

    // Validate file size (max 5MB)
    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      return c.json({ error: "File too large. Maximum size is 5MB." }, 400);
    }

    // Generate unique filename
    const timestamp = Date.now();
    const randomStr = Math.random().toString(36).substring(7);
    const extension = file.name.split(".").pop();
    const filename = `${timestamp}-${randomStr}.${extension}`;
    const key = `${category}/${filename}`;

    // Upload to R2
    const arrayBuffer = await file.arrayBuffer();
    await c.env.R2_BUCKET.put(key, arrayBuffer, {
      httpMetadata: {
        contentType: file.type,
      },
      customMetadata: {
        originalName: file.name,
        uploadedAt: new Date().toISOString(),
      },
    });

    return c.json({
      success: true,
      url: `/api/files/${key}`,
      key: key,
      filename: filename,
      originalName: file.name,
      size: file.size,
      type: file.type,
    });

  } catch (error: any) {
    console.error("Error uploading image:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Get file from R2
app.get("/files/:category/:filename", async (c) => {
  try {
    const category = c.req.param("category");
    const filename = c.req.param("filename");
    const key = `${category}/${filename}`;

    const object = await c.env.R2_BUCKET.get(key);

    if (!object) {
      return c.json({ error: "File not found" }, 404);
    }

    const headers = new Headers();
    object.writeHttpMetadata(headers);
    headers.set("etag", object.httpEtag);

    return c.body(object.body, { headers });

  } catch (error: any) {
    console.error("Error fetching file:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Delete image
app.delete("/uploads/images/:category/:filename", async (c) => {
  try {
    const category = c.req.param("category");
    const filename = c.req.param("filename");
    const key = `${category}/${filename}`;

    await c.env.R2_BUCKET.delete(key);

    return c.json({
      success: true,
      message: "Image deleted successfully"
    });

  } catch (error: any) {
    console.error("Error deleting image:", error);
    return c.json({ error: error.message }, 500);
  }
});

export default app;
