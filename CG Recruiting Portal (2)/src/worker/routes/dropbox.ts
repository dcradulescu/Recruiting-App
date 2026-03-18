import { Hono } from "hono";

const app = new Hono<{ Bindings: Env }>();

// Upload PDF to Dropbox
app.post("/dropbox/upload", async (c) => {
  try {
    const { pdfKey, filename, folderPath } = await c.req.json();
    
    if (!c.env.DROPBOX_ACCESS_TOKEN) {
      return c.json({ error: "Dropbox not configured" }, 400);
    }

    // Get PDF from R2
    const pdfObject = await c.env.R2_BUCKET.get(pdfKey);
    if (!pdfObject) {
      return c.json({ error: "PDF not found in storage" }, 404);
    }

    const pdfBytes = await pdfObject.arrayBuffer();
    
    // Upload to Dropbox
    const path = `${folderPath}/${filename}`;
    const uploadResponse = await fetch("https://content.dropboxapi.com/2/files/upload", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${c.env.DROPBOX_ACCESS_TOKEN}`,
        "Dropbox-API-Arg": JSON.stringify({
          path,
          mode: "add",
          autorename: true,
          mute: false
        }),
        "Content-Type": "application/octet-stream"
      },
      body: pdfBytes
    });

    if (!uploadResponse.ok) {
      const error = await uploadResponse.text();
      throw new Error(`Dropbox upload failed: ${error}`);
    }

    const result = await uploadResponse.json();
    
    // Update database with Dropbox path
    const db = c.env.DB;
    await db.prepare(
      `UPDATE generated_pdfs 
       SET dropbox_path = ?, updated_at = datetime('now')
       WHERE pdf_key = ?`
    ).bind(path, pdfKey).run();

    return c.json({ 
      success: true, 
      dropboxPath: path,
      result 
    });
  } catch (error: any) {
    console.error("Error uploading to Dropbox:", error);
    return c.json({ error: error.message }, 500);
  }
});

// List Dropbox folders
app.get("/dropbox/folders", async (c) => {
  try {
    if (!c.env.DROPBOX_ACCESS_TOKEN) {
      return c.json({ error: "Dropbox not configured" }, 400);
    }

    const response = await fetch("https://api.dropboxapi.com/2/files/list_folder", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${c.env.DROPBOX_ACCESS_TOKEN}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        path: "",
        recursive: false,
        include_deleted: false
      })
    });

    if (!response.ok) {
      throw new Error("Failed to list folders");
    }

    const data = await response.json() as { entries: any[] };
    const folders = data.entries.filter((entry: any) => entry[".tag"] === "folder");
    
    return c.json({ folders });
  } catch (error: any) {
    console.error("Error listing Dropbox folders:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Create Dropbox folder
app.post("/dropbox/create-folder", async (c) => {
  try {
    const { path } = await c.req.json();
    
    if (!c.env.DROPBOX_ACCESS_TOKEN) {
      return c.json({ error: "Dropbox not configured" }, 400);
    }

    const response = await fetch("https://api.dropboxapi.com/2/files/create_folder_v2", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${c.env.DROPBOX_ACCESS_TOKEN}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ path })
    });

    if (!response.ok) {
      throw new Error("Failed to create folder");
    }

    const result = await response.json() as { metadata: any };
    return c.json({ success: true, folder: result.metadata });
  } catch (error: any) {
    console.error("Error creating Dropbox folder:", error);
    return c.json({ error: error.message }, 500);
  }
});

export default app;
