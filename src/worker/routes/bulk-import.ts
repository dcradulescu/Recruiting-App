import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";

const app = new Hono<{ Bindings: Env }>();

const CreateBulkImportSchema = z.object({
  importType: z.enum(['candidates', 'applicants', 'employees', 'caregivers']),
  csvData: z.string(),
  filename: z.string().optional()
});

// Start bulk import
app.post("/", zValidator("json", CreateBulkImportSchema), async (c) => {
  try {
    const { importType, csvData, filename } = c.req.valid("json");
    const db = c.env.DB;
    const userId = c.req.header('X-User-ID') || 'system';

    // Parse CSV
    const rows = parseCSV(csvData);
    if (rows.length === 0) {
      return c.json({ error: "No data to import" }, 400);
    }

    // Create import record
    const importRecord = await db.prepare(`
      INSERT INTO bulk_imports (
        import_type,
        filename,
        total_rows,
        status,
        imported_by,
        started_at,
        created_at,
        updated_at
      ) VALUES (?, ?, ?, 'processing', ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
    `).bind(
      importType,
      filename || `import_${Date.now()}.csv`,
      rows.length,
      userId
    ).run();

    const importId = importRecord.meta.last_row_id;

    // Process import asynchronously
    processImport(db, importId, importType, rows).catch(error => {
      console.error('Import processing error:', error);
    });

    return c.json({
      success: true,
      importId,
      totalRows: rows.length,
      status: 'processing'
    }, 201);
  } catch (error: any) {
    console.error("Error creating bulk import:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Get import status
app.get("/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const db = c.env.DB;

    const importRecord = await db.prepare(`
      SELECT * FROM bulk_imports WHERE id = ?
    `).bind(id).first();

    if (!importRecord) {
      return c.json({ error: "Import not found" }, 404);
    }

    return c.json(importRecord);
  } catch (error: any) {
    console.error("Error fetching import:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Get all imports
app.get("/", async (c) => {
  try {
    const db = c.env.DB;
    const importType = c.req.query("type");

    let query = "SELECT * FROM bulk_imports WHERE 1=1";
    const params: any[] = [];

    if (importType) {
      query += " AND import_type = ?";
      params.push(importType);
    }

    query += " ORDER BY created_at DESC LIMIT 50";

    const imports = await db.prepare(query).bind(...params).all();

    return c.json({
      imports: imports.results
    });
  } catch (error: any) {
    console.error("Error fetching imports:", error);
    return c.json({ error: error.message }, 500);
  }
});

/**
 * Parse CSV data into rows
 */
function parseCSV(csvData: string): any[] {
  const lines = csvData.split('\n').filter(line => line.trim());
  if (lines.length < 2) return [];

  const headers = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, ''));
  const rows: any[] = [];

  for (let i = 1; i < lines.length; i++) {
    const values = parseCSVLine(lines[i]);
    const row: any = {};
    
    headers.forEach((header, index) => {
      row[header] = values[index] || '';
    });
    
    rows.push(row);
  }

  return rows;
}

/**
 * Parse a single CSV line handling quoted values
 */
function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  
  result.push(current.trim());
  return result;
}

/**
 * Process the import
 */
async function processImport(
  db: D1Database,
  importId: number,
  importType: string,
  rows: any[]
): Promise<void> {
  let successCount = 0;
  let failCount = 0;
  const errors: string[] = [];

  for (const row of rows) {
    try {
      switch (importType) {
        case 'candidates':
          await importCandidate(db, row);
          break;
        case 'applicants':
          await importApplicant(db, row);
          break;
        case 'employees':
          await importEmployee(db, row);
          break;
        case 'caregivers':
          await importCaregiver(db, row);
          break;
      }
      successCount++;
    } catch (error: any) {
      failCount++;
      errors.push(`Row ${successCount + failCount}: ${error.message}`);
    }
  }

  // Update import record
  await db.prepare(`
    UPDATE bulk_imports
    SET 
      successful_rows = ?,
      failed_rows = ?,
      status = ?,
      error_log = ?,
      completed_at = CURRENT_TIMESTAMP,
      updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `).bind(
    successCount,
    failCount,
    failCount === 0 ? 'completed' : 'completed_with_errors',
    errors.length > 0 ? errors.join('\n') : null,
    importId
  ).run();
}

/**
 * Import a candidate
 */
async function importCandidate(db: D1Database, row: any): Promise<void> {
  const candidateId = row.candidate_id || `IMP_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  
  await db.prepare(`
    INSERT INTO candidates (
      candidate_id,
      source_platform,
      first_name,
      last_name,
      email,
      phone_mobile,
      city,
      state,
      zip_code,
      years_experience,
      primary_language,
      is_cna,
      cna_license_number,
      desired_hourly_rate,
      created_at,
      updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
  `).bind(
    candidateId,
    'bulk_import',
    row.first_name || row.firstName || '',
    row.last_name || row.lastName || '',
    row.email || '',
    row.phone || row.phone_mobile || '',
    row.city || '',
    row.state || '',
    row.zip || row.zip_code || '',
    parseInt(row.years_experience || '0') || 0,
    row.language || row.primary_language || 'English',
    row.is_cna === 'true' || row.is_cna === '1' || row.cna === 'yes',
    row.cna_license || row.cna_license_number || '',
    parseFloat(row.hourly_rate || row.desired_hourly_rate || '0') || 0
  ).run();
}

/**
 * Import an applicant
 */
async function importApplicant(db: D1Database, row: any): Promise<void> {
  await db.prepare(`
    INSERT INTO applicants (
      first_name,
      last_name,
      email,
      phone,
      status,
      created_at,
      updated_at
    ) VALUES (?, ?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
  `).bind(
    row.first_name || row.firstName || '',
    row.last_name || row.lastName || '',
    row.email || '',
    row.phone || '',
    row.status || 'application'
  ).run();
}

/**
 * Import an employee
 */
async function importEmployee(db: D1Database, row: any): Promise<void> {
  await db.prepare(`
    INSERT INTO office_employees (
      first_name,
      last_name,
      email,
      phone,
      job_title,
      department,
      role,
      status,
      hire_date,
      created_at,
      updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
  `).bind(
    row.first_name || row.firstName || '',
    row.last_name || row.lastName || '',
    row.email || '',
    row.phone || '',
    row.job_title || row.title || '',
    row.department || '',
    row.role || 'employee',
    row.status || 'active',
    row.hire_date || null
  ).run();
}

/**
 * Import a caregiver
 */
async function importCaregiver(db: D1Database, row: any): Promise<void> {
  await db.prepare(`
    INSERT INTO caregivers (
      first_name,
      last_name,
      email,
      cell_phone,
      birth_date,
      gender,
      status,
      hourly_rate,
      created_at,
      updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
  `).bind(
    row.first_name || row.firstName || '',
    row.last_name || row.lastName || '',
    row.email || '',
    row.phone || row.cell_phone || '',
    row.birth_date || row.dob || null,
    row.gender || '',
    row.status || 'applicant',
    parseFloat(row.hourly_rate || row.pay_rate || '0') || 0
  ).run();
}

export default app;
