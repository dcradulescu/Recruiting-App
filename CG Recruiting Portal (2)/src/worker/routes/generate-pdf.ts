import { Hono } from "hono";
import { PDFDocument, rgb, StandardFonts } from "pdf-lib";

const app = new Hono<{ Bindings: Env }>();

// Generate PDF from template and data
app.post("/generate-pdf", async (c) => {
  try {
    const body = await c.req.json();
    const { templateId, formData, applicationId } = body;

    const db = c.env.DB;

    // Get template
    const template = await db.prepare(
      `SELECT id, name, template_type, background_pdf_key, field_mappings, page_dimensions
       FROM pdf_templates 
       WHERE id = ? AND is_active = 1`
    ).bind(templateId).first();

    if (!template) {
      return c.json({ error: "Template not found or inactive" }, 404);
    }

    const fieldMappings = JSON.parse(template.field_mappings as string);

    // Get background PDF from R2
    const backgroundObject = await c.env.R2_BUCKET.get(template.background_pdf_key as string);
    if (!backgroundObject) {
      return c.json({ error: "Background PDF not found" }, 404);
    }

    const backgroundBytes = await backgroundObject.arrayBuffer();
    
    // Load PDF
    const pdfDoc = await PDFDocument.load(backgroundBytes);
    const pages = pdfDoc.getPages();
    
    // Embed font
    const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

    // Draw fields on PDF
    for (const mapping of fieldMappings) {
      const page = pages[mapping.position.page];
      if (!page) continue;

      const value = getNestedValue(formData, mapping.fieldKey);
      if (value === null || value === undefined) continue;

      const { height } = page.getSize();
      const yPos = height - mapping.position.y - mapping.position.height;

      if (mapping.isCheckbox) {
        // Draw checkbox
        if (value === true || value === 1 || value === "true") {
          page.drawText("✓", {
            x: mapping.position.x,
            y: yPos,
            size: mapping.fontSize,
            font: fontBold,
            color: rgb(0, 0, 0)
          });
        }
      } else {
        // Draw text
        const textValue = String(value);
        const fontSize = mapping.fontSize;
        
        page.drawText(textValue, {
          x: mapping.position.x,
          y: yPos,
          size: fontSize,
          font: font,
          color: hexToRgb(mapping.fontColor),
          maxWidth: mapping.position.width
        });
      }
    }

    // Save PDF
    const pdfBytes = await pdfDoc.save();
    
    // Upload to R2
    const timestamp = Date.now();
    const key = `generated-pdfs/${applicationId || 'unknown'}/${template.template_type}-${timestamp}.pdf`;
    
    await c.env.R2_BUCKET.put(key, pdfBytes, {
      httpMetadata: {
        contentType: "application/pdf"
      }
    });

    // Save record to database (if applicationId provided)
    if (applicationId) {
      await db.prepare(
        `INSERT INTO generated_pdfs 
         (application_id, template_id, pdf_key, metadata, created_at, updated_at)
         VALUES (?, ?, ?, ?, datetime('now'), datetime('now'))`
      ).bind(
        applicationId,
        templateId,
        key,
        JSON.stringify({ templateName: template.name })
      ).run();
    }

    return c.json({ 
      key, 
      url: `/api/download-pdf/${encodeURIComponent(key)}`
    });
  } catch (error: any) {
    console.error("Error generating PDF:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Download generated PDF
app.get("/download-pdf/:key{.+}", async (c) => {
  try {
    const key = decodeURIComponent(c.req.param("key"));
    const object = await c.env.R2_BUCKET.get(key);
    
    if (!object) {
      return c.json({ error: "PDF not found" }, 404);
    }

    const headers = new Headers();
    object.writeHttpMetadata(headers);
    headers.set("etag", object.httpEtag);
    headers.set("content-disposition", "attachment");
    
    return c.body(object.body, { headers });
  } catch (error: any) {
    console.error("Error downloading PDF:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Helper: Get nested value from object
function getNestedValue(obj: any, path: string): any {
  return path.split('.').reduce((current, key) => {
    if (current && typeof current === 'object') {
      return current[key];
    }
    return undefined;
  }, obj);
}

// Helper: Convert hex color to RGB
function hexToRgb(hex: string) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result 
    ? rgb(
        parseInt(result[1], 16) / 255,
        parseInt(result[2], 16) / 255,
        parseInt(result[3], 16) / 255
      )
    : rgb(0, 0, 0);
}

export default app;
