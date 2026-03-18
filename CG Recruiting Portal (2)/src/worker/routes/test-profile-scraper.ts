import { Hono } from "hono";
import FirecrawlApp from '@mendable/firecrawl-js';

const app = new Hono<{ Bindings: Env }>();

app.get("/test-profile-scraper", async (c) => {
  try {
    const apiKey = c.env.FIRECRAWL_API_KEY;
    if (!apiKey) {
      return c.json({ error: 'FIRECRAWL_API_KEY not configured' }, 500);
    }

    const firecrawl = new FirecrawlApp({ apiKey });

    // Test profile URL from the first candidate we found earlier
    const profileUrl = 'https://www.mycnajobs.com/display-resume/21307082/easley-29640.html?searchId=1768849506.0397&page=1&';

    console.log('Testing profile scrape of:', profileUrl);

    const scrapeResult = await firecrawl.scrape(profileUrl, {
      formats: ['markdown', 'html'],
      onlyMainContent: true,
      waitFor: 3000
    });

    if (!scrapeResult || !scrapeResult.markdown) {
      return c.json({ error: 'Scrape failed or returned no content' }, 500);
    }

    const markdown = scrapeResult.markdown || '';
    const html = scrapeResult.html || '';

    // Parse candidate profile data
    const candidateData = parseProfileData(markdown, html, profileUrl);
    
    // Return raw data and parsed profile for inspection
    return c.json({
      success: true,
      url: profileUrl,
      candidate: candidateData,
      markdown_preview: markdown.substring(0, 3000),
      full_markdown_length: markdown.length,
      full_html_length: html.length
    });

  } catch (error: any) {
    console.error('Test profile scraper error:', error);
    return c.json({ 
      error: error.message,
      stack: error.stack 
    }, 500);
  }
});

interface ProfileData {
  // Basic info
  candidate_id: string | null;
  source_platform: string;
  first_name: string | null;
  last_name: string | null;
  full_name: string | null;
  email: string | null;
  phone_mobile: string | null;
  city: string | null;
  state: string | null;
  zip_code: string | null;
  
  // Dates
  profile_checked_in_date: string | null;
  
  // Work preferences
  years_experience: number | null;
  last_employer: string | null;
  desired_hourly_rate: number | null;
  rate_negotiable: boolean | null;
  max_travel_miles: number | null;
  willing_to_drive_client: boolean | null;
  open_to_live_in: boolean | null;
  employment_type_preference: string | null;
  available_shifts: string | null;
  available_days: string | null;
  
  // Certifications
  is_cna: boolean | null;
  cna_license_number: string | null;
  cna_state: string | null;
  cpr_certified: boolean | null;
  bls_certified: boolean | null;
  first_aid_certified: boolean | null;
  tb_test_completed: boolean | null;
  fingerprinting_completed: boolean | null;
  background_check_level: string | null;
  
  // Capabilities
  can_lift_25_plus_lbs: boolean | null;
  dogs_acceptable: boolean | null;
  cats_acceptable: boolean | null;
  smokers_acceptable: boolean | null;
  specializations: string | null;
  
  // Profile info
  profile_url: string;
  primary_language: string | null;
}

function parseProfileData(markdown: string, _html: string, profileUrl: string): ProfileData {
  const data: ProfileData = {
    candidate_id: null,
    source_platform: 'MyCNAJobs',
    first_name: null,
    last_name: null,
    full_name: null,
    email: null,
    phone_mobile: null,
    city: null,
    state: null,
    zip_code: null,
    profile_checked_in_date: null,
    years_experience: null,
    last_employer: null,
    desired_hourly_rate: null,
    rate_negotiable: null,
    max_travel_miles: null,
    willing_to_drive_client: null,
    open_to_live_in: null,
    employment_type_preference: null,
    available_shifts: null,
    available_days: null,
    is_cna: null,
    cna_license_number: null,
    cna_state: null,
    cpr_certified: null,
    bls_certified: null,
    first_aid_certified: null,
    tb_test_completed: null,
    fingerprinting_completed: null,
    background_check_level: null,
    can_lift_25_plus_lbs: null,
    dogs_acceptable: null,
    cats_acceptable: null,
    smokers_acceptable: null,
    specializations: null,
    profile_url: profileUrl,
    primary_language: null
  };
  
  // Extract candidate ID from URL
  const idMatch = profileUrl.match(/\/display-resume\/(\d+)\//);
  if (idMatch) {
    data.candidate_id = `MCNJ-${idMatch[1]}`;
  }
  
  // State name to abbreviation map
  const stateMap: Record<string, string> = {
    'Alabama': 'AL', 'Alaska': 'AK', 'Arizona': 'AZ', 'Arkansas': 'AR', 'California': 'CA',
    'Colorado': 'CO', 'Connecticut': 'CT', 'Delaware': 'DE', 'Florida': 'FL', 'Georgia': 'GA',
    'Hawaii': 'HI', 'Idaho': 'ID', 'Illinois': 'IL', 'Indiana': 'IN', 'Iowa': 'IA',
    'Kansas': 'KS', 'Kentucky': 'KY', 'Louisiana': 'LA', 'Maine': 'ME', 'Maryland': 'MD',
    'Massachusetts': 'MA', 'Michigan': 'MI', 'Minnesota': 'MN', 'Mississippi': 'MS', 'Missouri': 'MO',
    'Montana': 'MT', 'Nebraska': 'NE', 'Nevada': 'NV', 'New Hampshire': 'NH', 'New Jersey': 'NJ',
    'New Mexico': 'NM', 'New York': 'NY', 'North Carolina': 'NC', 'North Dakota': 'ND', 'Ohio': 'OH',
    'Oklahoma': 'OK', 'Oregon': 'OR', 'Pennsylvania': 'PA', 'Rhode Island': 'RI', 'South Carolina': 'SC',
    'South Dakota': 'SD', 'Tennessee': 'TN', 'Texas': 'TX', 'Utah': 'UT', 'Vermont': 'VT',
    'Virginia': 'VA', 'Washington': 'WA', 'West Virginia': 'WV', 'Wisconsin': 'WI', 'Wyoming': 'WY'
  };
  
  const lines = markdown.split('\n');
  let inSpecializationsSection = false;
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    const lowerLine = line.toLowerCase();
    
    // Track when we enter/exit SPECIALIZATIONS section
    if (lowerLine === '#### specializations') {
      inSpecializationsSection = true;
      continue;
    } else if (line.startsWith('####') && inSpecializationsSection) {
      inSpecializationsSection = false;
    }
    
    // Extract name from headings like "## Ashley C." or "# Ashley C."
    if (!data.first_name && line.match(/^#{1,4}\s+([A-Z][a-z]+)\s+([A-Z]\.?)$/)) {
      const nameMatch = line.match(/^#{1,4}\s+([A-Z][a-z]+)\s+([A-Z]\.?)$/);
      if (nameMatch) {
        data.first_name = nameMatch[1];
        data.last_name = nameMatch[2].replace('.', '');
        data.full_name = `${nameMatch[1]} ${nameMatch[2]}`;
      }
    }
    
    // Extract email
    const emailMatch = line.match(/([a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+\.[a-zA-Z0-9_-]+)/);
    if (emailMatch) {
      data.email = emailMatch[1];
    }
    
    // Extract phone - look for patterns like "(312) 566-8520"
    const phoneMatch = line.match(/\((\d{3})\)\s*(\d{3})-(\d{4})/);
    if (phoneMatch) {
      data.phone_mobile = `${phoneMatch[1]}${phoneMatch[2]}${phoneMatch[3]}`;
    }
    
    // Extract location from heading like "#### Easley, South Carolina (29640)"
    if (line.startsWith('####') && line.includes(',') && line.includes('(')) {
      const locationMatch = line.match(/####\s+([A-Za-z\s]+),\s+([A-Za-z\s]+)\s+\((\d{5})\)/);
      if (locationMatch) {
        data.city = locationMatch[1].trim();
        const stateName = locationMatch[2].trim();
        data.state = stateMap[stateName] || stateName;
        data.zip_code = locationMatch[3];
      }
    }
    
    // Extract checked-in date from lines like "_01/19/2026_"
    if (!data.profile_checked_in_date && line.match(/_(\d{2}\/\d{2}\/\d{4})_/)) {
      const dateMatch = line.match(/_(\d{2})\/(\d{2})\/(\d{4})_/);
      if (dateMatch) {
        // Convert MM/DD/YYYY to YYYY-MM-DD
        data.profile_checked_in_date = `${dateMatch[3]}-${dateMatch[1]}-${dateMatch[2]}`;
      }
    }
    
    // Extract last employer from "**Last Employer:**" followed by employer name on next line
    if (line.includes('**Last Employer:**')) {
      // Look at next line for employer name
      if (i + 1 < lines.length) {
        const nextLine = lines[i + 1].trim();
        if (nextLine && !nextLine.startsWith('#') && !nextLine.startsWith('*')) {
          data.last_employer = nextLine;
        }
      }
      // Also try inline match
      const employerMatch = line.match(/\*\*Last Employer:\*\*\s*(.+)/);
      if (employerMatch && employerMatch[1].trim()) {
        data.last_employer = employerMatch[1].trim();
      }
    }
    
    // Extract years of experience from "5 Years Experience" or "### 5  Years Experience"
    if (!data.years_experience && lowerLine.includes('years experience')) {
      const expMatch = line.match(/(\d+)\s+Years?\s+Experience/i);
      if (expMatch) {
        data.years_experience = parseInt(expMatch[1]);
      }
    }
    
    // Extract hourly rate - "Seeking" header followed by "$15/hour" on next line
    if (line === 'Seeking' || line.includes('Seeking')) {
      // Look ahead for rate on next few lines
      for (let j = i; j < Math.min(i + 5, lines.length); j++) {
        const nextLine = lines[j];
        const rateMatch = nextLine.match(/\$(\d+(?:\.\d{2})?)/);
        if (rateMatch) {
          data.desired_hourly_rate = parseFloat(rateMatch[1]);
        }
        if (nextLine.toLowerCase().includes('negotiable')) {
          data.rate_negotiable = true;
        }
      }
    }
    
    // Extract travel distance from "Travel 25 Miles"
    if (line.match(/Travel\s+(\d+)\s+Miles/i)) {
      const travelMatch = line.match(/Travel\s+(\d+)\s+Miles/i);
      if (travelMatch) {
        data.max_travel_miles = parseInt(travelMatch[1]);
      }
    }
    
    // Extract language from "#### LANGUAGE" section
    if (lowerLine === '#### language' && i + 2 < lines.length) {
      data.primary_language = lines[i + 2].trim();
    }
    
    // Check for CNA certification
    if (lowerLine.includes('cna') || lowerLine.includes('certified nursing assistant')) {
      data.is_cna = true;
      
      const cnaLicenseMatch = line.match(/(?:cna|license|certification)(?:\s+#)?:?\s*([A-Z0-9-]+)/i);
      if (cnaLicenseMatch) {
        data.cna_license_number = cnaLicenseMatch[1];
      }
      
      const cnaStateMatch = line.match(/(?:cna|license)\s+(?:in\s+)?([A-Z]{2})/);
      if (cnaStateMatch) {
        data.cna_state = cnaStateMatch[1];
      }
    }
    
    // Check certifications
    if (lowerLine.includes('cpr')) {
      data.cpr_certified = true;
    }
    if (lowerLine.includes('bls') || lowerLine.includes('basic life support')) {
      data.bls_certified = true;
    }
    if (lowerLine.includes('first aid')) {
      data.first_aid_certified = true;
    }
    if (lowerLine.includes('tb test') || lowerLine.includes('tuberculosis')) {
      data.tb_test_completed = true;
    }
    if (lowerLine.includes('fingerprint')) {
      data.fingerprinting_completed = true;
    }
    if (lowerLine.includes('background check')) {
      if (lowerLine.includes('level 2')) {
        data.background_check_level = 'Level 2';
      } else if (lowerLine.includes('level 1')) {
        data.background_check_level = 'Level 1';
      } else {
        data.background_check_level = 'Completed';
      }
    }
    
    // Check preferences
    if (lowerLine.includes('full-time') || lowerLine.includes('full time')) {
      data.employment_type_preference = data.employment_type_preference 
        ? `${data.employment_type_preference}, Full-Time` 
        : 'Full-Time';
    }
    if (lowerLine.includes('part-time') || lowerLine.includes('part time')) {
      data.employment_type_preference = data.employment_type_preference 
        ? `${data.employment_type_preference}, Part-Time` 
        : 'Part-Time';
    }
    if (lowerLine.includes('live-in') || lowerLine.includes('live in')) {
      data.open_to_live_in = true;
      data.employment_type_preference = data.employment_type_preference 
        ? `${data.employment_type_preference}, Live-In` 
        : 'Live-In';
    }
    
    // Shift preferences
    if (lowerLine.includes('day shift')) {
      data.available_shifts = data.available_shifts 
        ? `${data.available_shifts}, Day Shift` 
        : 'Day Shift';
    }
    if (lowerLine.includes('night shift')) {
      data.available_shifts = data.available_shifts 
        ? `${data.available_shifts}, Night Shift` 
        : 'Night Shift';
    }
    if (lowerLine.includes('evening shift')) {
      data.available_shifts = data.available_shifts 
        ? `${data.available_shifts}, Evening Shift` 
        : 'Evening Shift';
    }
    
    // Day availability
    if (lowerLine.includes('weekdays')) {
      data.available_days = data.available_days 
        ? `${data.available_days}, Weekdays` 
        : 'Weekdays';
    }
    if (lowerLine.includes('weekends')) {
      data.available_days = data.available_days 
        ? `${data.available_days}, Weekends` 
        : 'Weekends';
    }
    
    // Pet preferences
    if (lowerLine.includes('comfortable with dogs') || lowerLine.includes('dogs ok') || lowerLine.includes('dogs acceptable')) {
      data.dogs_acceptable = true;
    }
    if (lowerLine.includes('comfortable with cats') || lowerLine.includes('cats ok') || lowerLine.includes('cats acceptable')) {
      data.cats_acceptable = true;
    }
    
    // Smoking
    if (lowerLine.includes('smoker') && !lowerLine.includes('non-smoker')) {
      data.smokers_acceptable = true;
    }
    
    // Physical capabilities
    if (lowerLine.includes('lift') && lowerLine.includes('25')) {
      data.can_lift_25_plus_lbs = true;
    }
    
    // Driving
    if (lowerLine.includes('drive') && lowerLine.includes('client')) {
      data.willing_to_drive_client = true;
    }
    
    // Specializations - only collect from items in the SPECIALIZATIONS section
    // Skip items that are certifications/checks since we have dedicated fields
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
  
  // Clean up employment type preference duplicates
  if (data.employment_type_preference) {
    const types = data.employment_type_preference.split(', ');
    const uniqueTypes = Array.from(new Set(types));
    data.employment_type_preference = uniqueTypes.join(', ');
  }
  
  return data;
}

export default app;
