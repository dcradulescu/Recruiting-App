import { Hono } from 'hono';
import { z } from 'zod';
import { calculateQualityScore, getQualityRating } from '../lib/quality-scorer';

const app = new Hono<{ Bindings: Env }>();

// Validation schema
const candidateSchema = z.object({
  candidate_id: z.string().optional(),
  source_platform: z.string(),
  first_name: z.string().optional(),
  last_name: z.string().optional(),
  full_name: z.string().optional(),
  email: z.string().email().optional(),
  phone_mobile: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  zip_code: z.string().optional(),
  profile_checked_in_date: z.string().optional(),
  application_date: z.string().optional(),
  profile_reviewed_date: z.string().optional(),
  ats_status: z.string().optional(),
  years_experience: z.number().int().optional(),
  last_employer: z.string().optional(),
  desired_hourly_rate: z.number().optional(),
  desired_daily_rate: z.number().optional(),
  rate_negotiable: z.boolean().optional(),
  max_travel_miles: z.number().int().optional(),
  willing_to_drive_client: z.boolean().optional(),
  open_to_live_in: z.boolean().optional(),
  employment_type_preference: z.string().optional(),
  available_shifts: z.string().optional(),
  available_days: z.string().optional(),
  primary_language: z.string().optional(),
  is_cna: z.boolean().optional(),
  cna_license_number: z.string().optional(),
  cna_state: z.string().optional(),
  cna_certification_date: z.string().optional(),
  cpr_certified: z.boolean().optional(),
  bls_certified: z.boolean().optional(),
  first_aid_certified: z.boolean().optional(),
  tb_test_completed: z.boolean().optional(),
  fingerprinting_completed: z.boolean().optional(),
  background_check_level: z.string().optional(),
  can_lift_25_plus_lbs: z.boolean().optional(),
  dogs_acceptable: z.boolean().optional(),
  cats_acceptable: z.boolean().optional(),
  smokers_acceptable: z.boolean().optional(),
  specializations: z.string().optional(),
  resume_file_id: z.string().optional(),
  resume_file_name: z.string().optional(),
  resume_file_type: z.string().optional(),
  resume_file_size_bytes: z.number().int().optional(),
  resume_storage_url: z.string().optional(),
  resume_uploaded_at: z.string().optional(),
  internal_notes: z.string().optional(),
  next_action: z.string().optional(),
  last_contacted_at: z.string().optional(),
  profile_url: z.string().optional(),
});

// Advanced search endpoint with comprehensive filters
app.get('/search', async (c) => {
  const db = c.env.DB;
  const { 
    search, dateFrom, dateTo, stage, city, state, 
    skillLevel, minExperience, maxExperience, source,
    qualityScoreMin, hasCertifications, sort, direction,
    page, limit, export: exportCsv
  } = c.req.query();

  let query = 'SELECT * FROM candidates WHERE 1=1';
  let countQuery = 'SELECT COUNT(*) as total FROM candidates WHERE 1=1';
  const params: any[] = [];
  const countParams: any[] = [];

  // Quick search (name, email, phone)
  if (search) {
    const searchPattern = `%${search}%`;
    const searchCondition = ` AND (
      first_name LIKE ? OR 
      last_name LIKE ? OR 
      full_name LIKE ? OR 
      email LIKE ? OR 
      phone_mobile LIKE ?
    )`;
    query += searchCondition;
    countQuery += searchCondition;
    params.push(searchPattern, searchPattern, searchPattern, searchPattern, searchPattern);
    countParams.push(searchPattern, searchPattern, searchPattern, searchPattern, searchPattern);
  }

  // Date range filter (application_date or created_at)
  if (dateFrom) {
    const dateCondition = ` AND (application_date >= ? OR (application_date IS NULL AND created_at >= ?))`;
    query += dateCondition;
    countQuery += dateCondition;
    params.push(dateFrom, dateFrom);
    countParams.push(dateFrom, dateFrom);
  }
  if (dateTo) {
    const dateCondition = ` AND (application_date <= ? OR (application_date IS NULL AND created_at <= ?))`;
    query += dateCondition;
    countQuery += dateCondition;
    params.push(dateTo, dateTo);
    countParams.push(dateTo, dateTo);
  }

  // Stage filter
  if (stage && stage !== 'all') {
    query += ' AND ats_status = ?';
    countQuery += ' AND ats_status = ?';
    params.push(stage);
    countParams.push(stage);
  }

  // City filter
  if (city && city !== 'All Cities') {
    query += ' AND city LIKE ?';
    countQuery += ' AND city LIKE ?';
    params.push(`%${city}%`);
    countParams.push(`%${city}%`);
  }

  // State filter
  if (state) {
    query += ' AND state = ?';
    countQuery += ' AND state = ?';
    params.push(state.toUpperCase());
    countParams.push(state.toUpperCase());
  }

  // Skill level filter (CNA/HHA vs Companion)
  if (skillLevel === 'cna') {
    query += ' AND is_cna = 1';
    countQuery += ' AND is_cna = 1';
  } else if (skillLevel === 'companion') {
    query += ' AND (is_cna = 0 OR is_cna IS NULL)';
    countQuery += ' AND (is_cna = 0 OR is_cna IS NULL)';
  }

  // Experience range
  if (minExperience) {
    query += ' AND years_experience >= ?';
    countQuery += ' AND years_experience >= ?';
    params.push(parseInt(minExperience));
    countParams.push(parseInt(minExperience));
  }
  if (maxExperience) {
    query += ' AND years_experience <= ?';
    countQuery += ' AND years_experience <= ?';
    params.push(parseInt(maxExperience));
    countParams.push(parseInt(maxExperience));
  }

  // Source platform
  if (source && source !== 'all') {
    query += ' AND source_platform LIKE ?';
    countQuery += ' AND source_platform LIKE ?';
    params.push(`%${source}%`);
    countParams.push(`%${source}%`);
  }

  // Quality score minimum
  if (qualityScoreMin) {
    query += ' AND quality_score >= ?';
    countQuery += ' AND quality_score >= ?';
    params.push(parseInt(qualityScoreMin));
    countParams.push(parseInt(qualityScoreMin));
  }

  // Certifications filter
  if (hasCertifications === 'cpr') {
    query += ' AND cpr_certified = 1';
    countQuery += ' AND cpr_certified = 1';
  } else if (hasCertifications === 'first_aid') {
    query += ' AND first_aid_certified = 1';
    countQuery += ' AND first_aid_certified = 1';
  } else if (hasCertifications === 'both') {
    query += ' AND cpr_certified = 1 AND first_aid_certified = 1';
    countQuery += ' AND cpr_certified = 1 AND first_aid_certified = 1';
  }

  // Sorting
  const sortField = sort || 'created_at';
  const sortDir = direction === 'asc' ? 'ASC' : 'DESC';
  
  // Validate sort field to prevent SQL injection
  const allowedSortFields = ['created_at', 'last_name', 'first_name', 'ats_status', 'years_experience', 'quality_score', 'application_date', 'city'];
  const safeSortField = allowedSortFields.includes(sortField) ? sortField : 'created_at';
  
  query += ` ORDER BY ${safeSortField} ${sortDir}`;

  // Get total count
  const countResult = await db.prepare(countQuery).bind(...countParams).first() as any;
  const total = countResult?.total || 0;

  // Pagination (skip for CSV export)
  if (exportCsv !== 'csv') {
    const pageNum = parseInt(page || '1');
    const limitNum = parseInt(limit || '25');
    const offset = (pageNum - 1) * limitNum;
    
    query += ' LIMIT ? OFFSET ?';
    params.push(limitNum, offset);
  }

  const result = await db.prepare(query).bind(...params).all();
  
  // Calculate quality scores for results
  const candidates = (result.results || []).map((candidate: any) => {
    const qualityScore = calculateQualityScore(candidate);
    return {
      ...candidate,
      quality_score: candidate.quality_score || qualityScore.overall,
    };
  });

  // CSV export
  if (exportCsv === 'csv') {
    const headers = ['ID', 'First Name', 'Last Name', 'Email', 'Phone', 'City', 'State', 'Stage', 'Skill Level', 'Experience', 'Quality Score', 'Source', 'Applied Date'];
    const rows = candidates.map((c: any) => [
      c.id,
      c.first_name || '',
      c.last_name || '',
      c.email || '',
      c.phone_mobile || '',
      c.city || '',
      c.state || '',
      c.ats_status || 'new',
      c.is_cna ? 'CNA/HHA' : 'Companion',
      c.years_experience || '',
      c.quality_score || '',
      c.source_platform || '',
      c.application_date || c.created_at || ''
    ]);
    
    const csv = [headers.join(','), ...rows.map(r => r.map((v: any) => `"${String(v).replace(/"/g, '""')}"`).join(','))].join('\n');
    
    return new Response(csv, {
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': `attachment; filename="applicants-${new Date().toISOString().split('T')[0]}.csv"`
      }
    });
  }

  return c.json({ candidates, total });
});

// List candidates with filters
app.get('/', async (c) => {
  const db = c.env.DB;
  const { status, city, state, min_experience, source, min_quality, quality_rating } = c.req.query();

  let query = 'SELECT * FROM candidates WHERE 1=1';
  const params: any[] = [];

  if (status) {
    query += ' AND ats_status = ?';
    params.push(status);
  }
  if (city) {
    query += ' AND city = ?';
    params.push(city);
  }
  if (state) {
    query += ' AND state = ?';
    params.push(state);
  }
  if (min_experience) {
    query += ' AND years_experience >= ?';
    params.push(parseInt(min_experience));
  }
  if (source) {
    query += ' AND source_platform = ?';
    params.push(source);
  }

  query += ' ORDER BY created_at DESC';

  const result = await db.prepare(query).bind(...params).all();
  
  // Calculate quality scores and apply quality filters
  let candidates = (result.results || []).map((candidate: any) => {
    const qualityScore = calculateQualityScore(candidate);
    const qualityRating = getQualityRating(qualityScore.overall);
    
    return {
      ...candidate,
      quality_score: qualityScore.overall,
      quality_rating: qualityRating,
      quality_details: qualityScore
    };
  });

  // Apply quality filters
  if (min_quality) {
    const minQualityScore = parseInt(min_quality);
    candidates = candidates.filter((c: any) => c.quality_score >= minQualityScore);
  }

  if (quality_rating) {
    candidates = candidates.filter((c: any) => c.quality_rating === quality_rating);
  }

  return c.json({ candidates });
});

// Get single candidate
app.get('/:id', async (c) => {
  const db = c.env.DB;
  const id = c.req.param('id');

  const result = await db
    .prepare('SELECT * FROM candidates WHERE id = ?')
    .bind(id)
    .first();

  if (!result) {
    return c.json({ error: 'Candidate not found' }, 404);
  }

  return c.json({ candidate: result });
});

// Create candidate
app.post('/', async (c) => {
  const db = c.env.DB;
  const body = await c.req.json();

  try {
    const validated = candidateSchema.parse(body);

    // Generate candidate_id if not provided
    if (!validated.candidate_id) {
      const timestamp = Date.now();
      const platform = validated.source_platform.replace(/[^A-Z]/g, '').toUpperCase();
      validated.candidate_id = `${platform}-${timestamp}`;
    }

    const columns = Object.keys(validated);
    const placeholders = columns.map(() => '?').join(', ');
    const values = Object.values(validated);

    const query = `
      INSERT INTO candidates (${columns.join(', ')}, created_at, updated_at)
      VALUES (${placeholders}, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
    `;

    const result = await db.prepare(query).bind(...values).run();

    return c.json({ 
      success: true, 
      id: result.meta.last_row_id,
      candidate_id: validated.candidate_id 
    }, 201);
  } catch (error: any) {
    return c.json({ error: error.message }, 400);
  }
});

// Update candidate
app.put('/:id', async (c) => {
  const db = c.env.DB;
  const id = c.req.param('id');
  const body = await c.req.json();

  try {
    const validated = candidateSchema.partial().parse(body);

    const updates = Object.entries(validated)
      .map(([key]) => `${key} = ?`)
      .join(', ');
    const values = Object.values(validated);

    const query = `
      UPDATE candidates 
      SET ${updates}, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `;

    await db.prepare(query).bind(...values, id).run();

    return c.json({ success: true });
  } catch (error: any) {
    return c.json({ error: error.message }, 400);
  }
});

// Delete candidate
app.delete('/:id', async (c) => {
  const db = c.env.DB;
  const id = c.req.param('id');

  await db.prepare('DELETE FROM candidates WHERE id = ?').bind(id).run();

  return c.json({ success: true });
});

// Import candidate from scraped profile
app.post('/import-from-profile', async (c) => {
  const db = c.env.DB;
  const body = await c.req.json();

  try {
    const { profile_url, source_platform } = body;

    if (!profile_url || !source_platform) {
      return c.json({ error: 'profile_url and source_platform required' }, 400);
    }

    // Fetch and parse the profile using Firecrawl
    const firecrawlResponse = await fetch('https://api.firecrawl.dev/v1/scrape', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${c.env.FIRECRAWL_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        url: profile_url,
        formats: ['markdown'],
      }),
    });

    if (!firecrawlResponse.ok) {
      return c.json({ error: 'Failed to scrape profile' }, 500);
    }

    const firecrawlData = await firecrawlResponse.json() as any;
    const markdown = firecrawlData.data?.markdown || '';

    // Parse candidate data from markdown
    const candidateData = parseProfileMarkdown(markdown, profile_url, source_platform);

    // Insert into database
    const columns = Object.keys(candidateData);
    const placeholders = columns.map(() => '?').join(', ');
    const values = Object.values(candidateData);

    const query = `
      INSERT INTO candidates (${columns.join(', ')}, created_at, updated_at)
      VALUES (${placeholders}, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
    `;

    const result = await db.prepare(query).bind(...values).run();

    return c.json({ 
      success: true, 
      id: result.meta.last_row_id,
      candidate: candidateData
    }, 201);
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
});

// Bulk import from search results
app.post('/bulk-import', async (c) => {
  const db = c.env.DB;
  const body = await c.req.json();

  try {
    const { profile_urls, source_platform } = body;

    if (!Array.isArray(profile_urls) || !source_platform) {
      return c.json({ error: 'profile_urls array and source_platform required' }, 400);
    }

    const imported: any[] = [];
    const errors: any[] = [];

    for (const profile_url of profile_urls) {
      try {
        // Fetch and parse the profile
        const firecrawlResponse = await fetch('https://api.firecrawl.dev/v1/scrape', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${c.env.FIRECRAWL_API_KEY}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            url: profile_url,
            formats: ['markdown'],
          }),
        });

        if (!firecrawlResponse.ok) {
          errors.push({ profile_url, error: 'Failed to scrape' });
          continue;
        }

        const firecrawlData = await firecrawlResponse.json() as any;
        const markdown = firecrawlData.data?.markdown || '';

        // Parse candidate data
        const candidateData = parseProfileMarkdown(markdown, profile_url, source_platform);

        // Insert into database
        const columns = Object.keys(candidateData);
        const placeholders = columns.map(() => '?').join(', ');
        const values = Object.values(candidateData);

        const query = `
          INSERT INTO candidates (${columns.join(', ')}, created_at, updated_at)
          VALUES (${placeholders}, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
        `;

        const result = await db.prepare(query).bind(...values).run();

        imported.push({
          id: result.meta.last_row_id,
          candidate_id: candidateData.candidate_id,
          profile_url
        });

        // Add small delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 1000));
      } catch (error: any) {
        errors.push({ profile_url, error: error.message });
      }
    }

    return c.json({ 
      success: true, 
      imported: imported.length,
      errors: errors.length,
      details: { imported, errors }
    });
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
});

// Helper function to parse profile markdown
function parseProfileMarkdown(markdown: string, profileUrl: string, sourcePlatform: string): any {
  const data: any = {
    source_platform: sourcePlatform,
    profile_url: profileUrl,
    ats_status: 'New',
    profile_checked_in_date: new Date().toISOString().split('T')[0],
  };

  const lines = markdown.split('\n');
  let inSpecializationsSection = false;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    const lowerLine = line.toLowerCase();

    // Track specializations section
    if (lowerLine === '#### specializations') {
      inSpecializationsSection = true;
      continue;
    } else if (line.startsWith('####') && inSpecializationsSection) {
      inSpecializationsSection = false;
    }

    // Name
    if (line.startsWith('# ') && !data.full_name) {
      data.full_name = line.substring(2).trim();
      const parts = data.full_name.split(' ');
      if (parts.length >= 2) {
        data.first_name = parts[0];
        data.last_name = parts.slice(1).join(' ');
      }
    }

    // Contact info
    if (lowerLine.includes('phone:')) {
      const phoneMatch = line.match(/(\d{3}[-.\s]?\d{3}[-.\s]?\d{4})/);
      if (phoneMatch) data.phone_mobile = phoneMatch[1];
    }
    if (lowerLine.includes('email:')) {
      const emailMatch = line.match(/([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/);
      if (emailMatch) data.email = emailMatch[1];
    }

    // Location
    if (lowerLine.includes('location:') || lowerLine.includes('city:')) {
      const locationMatch = line.match(/([A-Za-z\s]+),\s*([A-Z]{2})/);
      if (locationMatch) {
        data.city = locationMatch[1].trim();
        data.state = locationMatch[2];
      }
      const zipMatch = line.match(/\b(\d{5})\b/);
      if (zipMatch) data.zip_code = zipMatch[1];
    }

    // Experience
    if (lowerLine.includes('years of experience') || lowerLine.includes('experience:')) {
      const expMatch = line.match(/(\d+)\s*(?:years?|yrs?)/i);
      if (expMatch) data.years_experience = parseInt(expMatch[1]);
    }

    // Employer
    if (lowerLine.includes('employer:') || lowerLine.includes('current employer')) {
      const employerMatch = line.match(/(?:employer:|current employer:?)\s*(.+)/i);
      if (employerMatch) data.last_employer = employerMatch[1].trim();
    }

    // Hourly rate
    if (lowerLine.includes('hourly') && lowerLine.includes('rate')) {
      const rateMatch = line.match(/\$?(\d+(?:\.\d{2})?)/);
      if (rateMatch) data.desired_hourly_rate = parseFloat(rateMatch[1]);
    }

    // Travel distance
    if (lowerLine.includes('travel') && lowerLine.includes('mile')) {
      const milesMatch = line.match(/(\d+)\s*miles?/i);
      if (milesMatch) data.max_travel_miles = parseInt(milesMatch[1]);
    }

    // Certifications
    if (lowerLine.includes('cpr') && (lowerLine.includes('certified') || lowerLine.includes('certification'))) {
      data.cpr_certified = true;
    }
    if (lowerLine.includes('bls') || lowerLine.includes('life support')) {
      data.bls_certified = true;
    }
    if (lowerLine.includes('first aid')) {
      data.first_aid_certified = true;
    }
    if (lowerLine.includes('tb test') || lowerLine.includes('tuberculosis')) {
      data.tb_test_completed = true;
    }
    if (lowerLine.includes('finger print') || lowerLine.includes('fingerprint')) {
      data.fingerprinting_completed = true;
    }
    if (lowerLine.includes('background check')) {
      if (lowerLine.includes('level 2')) {
        data.background_check_level = 'Level 2';
      } else if (lowerLine.includes('level 1')) {
        data.background_check_level = 'Level 1';
      }
    }

    // CNA certification
    if (lowerLine.includes('cna') && (lowerLine.includes('certified') || lowerLine.includes('license'))) {
      data.is_cna = true;
    }

    // Preferences
    if (lowerLine.includes('lift 25') || lowerLine.includes('lift 25+')) {
      data.can_lift_25_plus_lbs = true;
    }
    if (lowerLine.includes('comfortable with dogs') || lowerLine.includes('dogs ok') || lowerLine.includes('dogs acceptable')) {
      data.dogs_acceptable = true;
    }
    if (lowerLine.includes('comfortable with cats') || lowerLine.includes('cats ok') || lowerLine.includes('cats acceptable')) {
      data.cats_acceptable = true;
    }
    if (lowerLine.includes('smokers acceptable') || lowerLine.includes('smoking ok')) {
      data.smokers_acceptable = true;
    }
    if (lowerLine.includes('willing to drive')) {
      data.willing_to_drive_client = true;
    }
    if (lowerLine.includes('live-in') || lowerLine.includes('live in')) {
      data.open_to_live_in = true;
    }

    // Employment type
    if (lowerLine.includes('full-time') && !data.employment_type_preference) {
      data.employment_type_preference = 'Full-Time';
    } else if (lowerLine.includes('full-time') && !data.employment_type_preference.includes('Full-Time')) {
      data.employment_type_preference += ', Full-Time';
    }
    if (lowerLine.includes('part-time')) {
      if (data.employment_type_preference && !data.employment_type_preference.includes('Part-Time')) {
        data.employment_type_preference += ', Part-Time';
      } else if (!data.employment_type_preference) {
        data.employment_type_preference = 'Part-Time';
      }
    }
    if (lowerLine.includes('live-in') || lowerLine.includes('live in')) {
      if (data.employment_type_preference && !data.employment_type_preference.includes('Live-In')) {
        data.employment_type_preference += ', Live-In';
      } else if (!data.employment_type_preference) {
        data.employment_type_preference = 'Live-In';
      }
    }

    // Shifts
    if (lowerLine.includes('day shift')) {
      data.available_shifts = data.available_shifts ? `${data.available_shifts}, Day Shift` : 'Day Shift';
    }
    if (lowerLine.includes('night shift')) {
      data.available_shifts = data.available_shifts ? `${data.available_shifts}, Night Shift` : 'Night Shift';
    }

    // Days
    if (lowerLine.includes('weekdays')) {
      data.available_days = data.available_days ? `${data.available_days}, Weekdays` : 'Weekdays';
    }
    if (lowerLine.includes('weekends')) {
      data.available_days = data.available_days ? `${data.available_days}, Weekends` : 'Weekends';
    }

    // Language
    if (lowerLine.includes('language:') || lowerLine.includes('primary language')) {
      const langMatch = line.match(/(?:language:|primary language:?)\s*(.+)/i);
      if (langMatch) data.primary_language = langMatch[1].trim();
    }

    // Specializations - only from dedicated section
    if (inSpecializationsSection && line.startsWith('- ')) {
      const specialization = line.substring(2).trim();
      const skipItems = [
        'finger printing', 'background check', 'cpr certification',
        'first aid', 'bls certification', 'tb test', 'cats acceptable',
        'dogs acceptable', 'smokers acceptable', 'lift 25'
      ];
      const shouldSkip = skipItems.some(item => specialization.toLowerCase().includes(item));

      if (specialization && !shouldSkip) {
        data.specializations = data.specializations
          ? `${data.specializations}; ${specialization}`
          : specialization;
      }
    }
  }

  // Generate candidate_id
  const timestamp = Date.now();
  const platform = sourcePlatform.replace(/[^A-Z]/g, '').toUpperCase();
  const namePart = data.first_name ? data.first_name.toUpperCase() : 'UNKNOWN';
  data.candidate_id = `${platform}-${namePart}-${timestamp}`;

  // Clean up employment type duplicates
  if (data.employment_type_preference) {
    const types = data.employment_type_preference.split(', ');
    const uniqueTypes = Array.from(new Set(types));
    data.employment_type_preference = uniqueTypes.join(', ');
  }

  return data;
}

export default app;
