import { Hono } from "hono";

const app = new Hono<{ Bindings: Env }>();

// Standardized certification names for consistency
const CERTIFICATION_MAPPINGS: Record<string, string> = {
  'cna': 'CNA',
  'certified nursing assistant': 'CNA',
  'cna certification': 'CNA',
  'hha': 'HHA',
  'home health aide': 'HHA',
  'hha & senior care specialist': 'HHA',
  'hha & senior care specialist training': 'HHA',
  'cpr': 'CPR',
  'cpr certification': 'CPR',
  'cpr certified': 'CPR',
  'first aid': 'First Aid',
  'first aid certification': 'First Aid',
  'first aid certified': 'First Aid',
  'bls': 'BLS',
  'bls certification': 'BLS',
  'bls certification (life support)': 'BLS',
  'basic life support': 'BLS',
  'caregiver certification': 'Caregiver',
  'caregiver': 'Caregiver',
  'coronavirus training': 'COVID-19 Training',
  'covid-19 training': 'COVID-19 Training',
  'dementia training': 'Dementia Care',
  'meaningful moments: dementia training for caregivers': 'Dementia Care',
  'alzheimer\'s training': 'Dementia Care',
};

// Normalize a single certification string
function normalizeCertification(cert: string): string {
  const lowerCert = cert.toLowerCase().trim();
  return CERTIFICATION_MAPPINGS[lowerCert] || cert.trim();
}

// Parse certifications from various formats
function parseCertifications(certField: any): string[] {
  if (!certField) return [];
  
  // If it's already an array
  if (Array.isArray(certField)) {
    return certField.map(c => normalizeCertification(String(c))).filter(Boolean);
  }
  
  // If it's a string
  if (typeof certField === 'string') {
    // Remove literal "null" strings
    if (certField === 'null' || certField === '[]' || certField === '') {
      return [];
    }
    
    // Try to parse as JSON
    try {
      const parsed = JSON.parse(certField);
      if (Array.isArray(parsed)) {
        return parsed.map(c => normalizeCertification(String(c))).filter(Boolean);
      }
      return [normalizeCertification(String(parsed))];
    } catch {
      // If not JSON, split by comma
      return certField.split(',').map(c => normalizeCertification(c)).filter(Boolean);
    }
  }
  
  return [];
}

// Clean string values (convert "null" to actual null)
function cleanString(value: any): string | null {
  if (value === null || value === undefined) return null;
  if (typeof value !== 'string') return String(value);
  
  const cleaned = value.trim();
  if (cleaned === '' || cleaned === 'null' || cleaned === 'Not Available' || cleaned === 'Not Provided') {
    return null;
  }
  return cleaned;
}

// Parse location into components
function parseLocation(location: string | null): { city: string | null; state: string | null; zipCode: string | null } {
  if (!location) return { city: null, state: null, zipCode: null };
  
  const parts = location.split(',').map(p => p.trim());
  
  if (parts.length >= 3) {
    return {
      city: parts[0] || null,
      state: parts[1] || null,
      zipCode: parts[2] || null
    };
  } else if (parts.length === 2) {
    // Check if second part is a zip code or state
    const secondPart = parts[1];
    if (/^\d{5}/.test(secondPart)) {
      return { city: parts[0], state: null, zipCode: secondPart };
    } else {
      return { city: parts[0], state: secondPart, zipCode: null };
    }
  }
  
  return { city: location, state: null, zipCode: null };
}

// Parse skills from raw data
function parseSkills(rawData: any): string[] {
  if (!rawData) return [];
  
  try {
    const data = typeof rawData === 'string' ? JSON.parse(rawData) : rawData;
    if (data.skills && Array.isArray(data.skills)) {
      return data.skills.map((s: any) => String(s).trim()).filter(Boolean);
    }
  } catch {
    // Ignore parse errors
  }
  
  return [];
}

// Get normalized candidates for Zapier export
app.get("/normalized-candidates", async (c) => {
  try {
    const db = c.env.DB;
    const limit = parseInt(c.req.query("limit") || "100");
    const offset = parseInt(c.req.query("offset") || "0");
    const status = c.req.query("status");
    const source = c.req.query("source");

    let query = "SELECT * FROM scraped_candidates WHERE 1=1";
    const bindings: any[] = [];

    if (status) {
      query += " AND status = ?";
      bindings.push(status);
    }

    if (source) {
      query += " AND source = ?";
      bindings.push(source);
    }

    query += " ORDER BY created_at DESC LIMIT ? OFFSET ?";
    bindings.push(limit, offset);

    const result = await db.prepare(query).bind(...bindings).all();

    // Normalize each candidate
    const normalizedCandidates = result.results.map((candidate: any) => {
      const location = parseLocation(candidate.location);
      const certifications = parseCertifications(candidate.certifications);
      const skills = parseSkills(candidate.raw_data);
      
      // Parse raw_data for additional fields
      let additionalData: any = {};
      try {
        additionalData = typeof candidate.raw_data === 'string' 
          ? JSON.parse(candidate.raw_data) 
          : candidate.raw_data || {};
      } catch {
        additionalData = {};
      }

      return {
        id: candidate.id,
        first_name: cleanString(candidate.first_name),
        last_name: cleanString(candidate.last_name),
        full_name: [cleanString(candidate.first_name), cleanString(candidate.last_name)]
          .filter(Boolean).join(' ') || null,
        email: cleanString(candidate.email),
        phone: cleanString(candidate.phone),
        city: location.city,
        state: location.state,
        zip_code: location.zipCode,
        certifications: certifications, // Clean array, not JSON string
        certifications_csv: certifications.join(', '), // For CSV-friendly export
        has_cna: certifications.includes('CNA'),
        has_cpr: certifications.includes('CPR'),
        has_first_aid: certifications.includes('First Aid'),
        has_bls: certifications.includes('BLS'),
        has_hha: certifications.includes('HHA'),
        skills: skills, // Clean array
        skills_csv: skills.join(', '), // For CSV-friendly export
        experience_years: candidate.experience_years,
        experience_level: cleanString(additionalData.experienceLevel),
        availability: cleanString(candidate.availability || additionalData.availability),
        employment_status: cleanString(additionalData.currentEmploymentStatus),
        last_employer: cleanString(additionalData.workHistory),
        education: cleanString(additionalData.education),
        source: candidate.source,
        source_url: candidate.source_url,
        status: candidate.status,
        notes: cleanString(candidate.notes),
        created_at: candidate.created_at,
        updated_at: candidate.updated_at
      };
    });

    return c.json({
      success: true,
      count: normalizedCandidates.length,
      offset,
      limit,
      candidates: normalizedCandidates
    });

  } catch (error: any) {
    console.error("Error fetching normalized candidates:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Get single normalized candidate
app.get("/normalized-candidates/:id", async (c) => {
  try {
    const db = c.env.DB;
    const id = c.req.param("id");

    const candidate = await db.prepare(
      "SELECT * FROM scraped_candidates WHERE id = ?"
    ).bind(id).first();

    if (!candidate) {
      return c.json({ error: "Candidate not found" }, 404);
    }

    const location = parseLocation(candidate.location as string);
    const certifications = parseCertifications(candidate.certifications);
    const skills = parseSkills(candidate.raw_data);
    
    let additionalData: any = {};
    try {
      additionalData = typeof candidate.raw_data === 'string' 
        ? JSON.parse(candidate.raw_data as string) 
        : candidate.raw_data || {};
    } catch {
      additionalData = {};
    }

    return c.json({
      success: true,
      candidate: {
        id: candidate.id,
        first_name: cleanString(candidate.first_name),
        last_name: cleanString(candidate.last_name),
        full_name: [cleanString(candidate.first_name), cleanString(candidate.last_name)]
          .filter(Boolean).join(' ') || null,
        email: cleanString(candidate.email),
        phone: cleanString(candidate.phone),
        city: location.city,
        state: location.state,
        zip_code: location.zipCode,
        certifications,
        certifications_csv: certifications.join(', '),
        has_cna: certifications.includes('CNA'),
        has_cpr: certifications.includes('CPR'),
        has_first_aid: certifications.includes('First Aid'),
        has_bls: certifications.includes('BLS'),
        has_hha: certifications.includes('HHA'),
        skills,
        skills_csv: skills.join(', '),
        experience_years: candidate.experience_years,
        experience_level: cleanString(additionalData.experienceLevel),
        availability: cleanString(candidate.availability || additionalData.availability),
        employment_status: cleanString(additionalData.currentEmploymentStatus),
        last_employer: cleanString(additionalData.workHistory),
        education: cleanString(additionalData.education),
        source: candidate.source,
        source_url: candidate.source_url,
        status: candidate.status,
        notes: cleanString(candidate.notes),
        created_at: candidate.created_at,
        updated_at: candidate.updated_at
      }
    });

  } catch (error: any) {
    console.error("Error fetching normalized candidate:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Clean up existing data in database
app.post("/cleanup-candidate-data", async (c) => {
  try {
    const db = c.env.DB;
    
    // Get all candidates with potential issues
    const candidates = await db.prepare(
      "SELECT id, email, first_name, last_name, certifications, location FROM scraped_candidates"
    ).all();

    let updated = 0;

    for (const candidate of candidates.results) {
      const updates: string[] = [];
      const bindings: any[] = [];

      // Clean email - convert "null" strings to actual NULL
      const rawEmail = candidate.email;
      if (rawEmail === 'null' || rawEmail === 'Not Available' || rawEmail === 'Not Provided' || rawEmail === '') {
        updates.push("email = NULL");
      } else {
        const cleanedEmail = cleanString(rawEmail);
        if (cleanedEmail !== rawEmail) {
          updates.push("email = ?");
          bindings.push(cleanedEmail);
        }
      }

      // Clean first_name
      const cleanedFirstName = cleanString(candidate.first_name);
      if (cleanedFirstName !== candidate.first_name) {
        updates.push("first_name = ?");
        bindings.push(cleanedFirstName);
      }

      // Clean last_name  
      const cleanedLastName = cleanString(candidate.last_name);
      if (cleanedLastName !== candidate.last_name) {
        updates.push("last_name = ?");
        bindings.push(cleanedLastName);
      }

      // Normalize certifications
      const certifications = parseCertifications(candidate.certifications);
      const normalizedCerts = JSON.stringify(certifications);
      if (normalizedCerts !== candidate.certifications) {
        updates.push("certifications = ?");
        bindings.push(normalizedCerts);
      }

      // Parse and clean location into separate fields
      const location = parseLocation(candidate.location as string);
      if (location.city) {
        updates.push("city = ?");
        bindings.push(location.city);
      }
      if (location.state) {
        updates.push("state = ?");
        bindings.push(location.state);
      }
      if (location.zipCode) {
        updates.push("zip_code = ?");
        bindings.push(location.zipCode);
      }

      if (updates.length > 0) {
        updates.push("updated_at = datetime('now')");
        bindings.push(candidate.id);
        
        await db.prepare(
          `UPDATE scraped_candidates SET ${updates.join(', ')} WHERE id = ?`
        ).bind(...bindings).run();
        
        updated++;
      }
    }

    return c.json({
      success: true,
      message: `Cleaned up ${updated} of ${candidates.results.length} candidates`,
      total: candidates.results.length,
      updated
    });

  } catch (error: any) {
    console.error("Error cleaning up data:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Export candidates in CSV format for Zapier
app.get("/export-candidates-csv", async (c) => {
  try {
    const db = c.env.DB;
    const status = c.req.query("status");

    let query = "SELECT * FROM scraped_candidates WHERE 1=1";
    const bindings: any[] = [];

    if (status) {
      query += " AND status = ?";
      bindings.push(status);
    }

    query += " ORDER BY created_at DESC";

    const result = await db.prepare(query).bind(...bindings).all();

    // Build CSV
    const headers = [
      'id', 'first_name', 'last_name', 'email', 'phone',
      'city', 'state', 'zip_code', 'certifications',
      'has_cna', 'has_cpr', 'has_first_aid', 'has_bls', 'has_hha',
      'skills', 'experience_years', 'availability', 'source', 'status', 'created_at'
    ];

    const rows = result.results.map((candidate: any) => {
      const location = parseLocation(candidate.location);
      const certifications = parseCertifications(candidate.certifications);
      const skills = parseSkills(candidate.raw_data);

      return [
        candidate.id,
        cleanString(candidate.first_name) || '',
        cleanString(candidate.last_name) || '',
        cleanString(candidate.email) || '',
        cleanString(candidate.phone) || '',
        location.city || '',
        location.state || '',
        location.zipCode || '',
        certifications.join('; '),
        certifications.includes('CNA') ? 'Yes' : 'No',
        certifications.includes('CPR') ? 'Yes' : 'No',
        certifications.includes('First Aid') ? 'Yes' : 'No',
        certifications.includes('BLS') ? 'Yes' : 'No',
        certifications.includes('HHA') ? 'Yes' : 'No',
        skills.join('; '),
        candidate.experience_years || '',
        cleanString(candidate.availability) || '',
        candidate.source || '',
        candidate.status || '',
        candidate.created_at || ''
      ].map(v => `"${String(v).replace(/"/g, '""')}"`).join(',');
    });

    const csv = [headers.join(','), ...rows].join('\n');

    return new Response(csv, {
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': 'attachment; filename="candidates.csv"'
      }
    });

  } catch (error: any) {
    console.error("Error exporting candidates:", error);
    return c.json({ error: error.message }, 500);
  }
});

export default app;
