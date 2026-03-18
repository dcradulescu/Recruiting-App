/**
 * Normalize application data for clean CRM/Zapier integration
 * - Converts null/undefined to empty strings
 * - Cleans placeholder values (NA, na@na.com, 000-00-0000, 01-01-9999)
 * - Ensures consistent boolean values
 * - Removes empty/null nested objects
 */

export function normalizeApplicationData(data: any): any {
  // Helper to check if a value is a placeholder
  const isPlaceholder = (value: any): boolean => {
    if (!value) return false;
    const str = String(value).toLowerCase().trim();
    return str === 'na' || 
           str === 'n/a' || 
           str === 'na@na.com' ||
           str === 'na@na' ||
           str === '000-00-0000' ||
           str === '0000000000' ||
           str === '000-000-0000' ||
           str === '01-01-9999' ||
           str === '01/01/9999';
  };

  // Helper to normalize a single value
  const normalizeValue = (value: any): any => {
    // Handle null/undefined
    if (value === null || value === undefined) return '';
    
    // Handle placeholder values
    if (isPlaceholder(value)) return '';
    
    // Handle booleans
    if (typeof value === 'boolean') return value;
    
    // Handle numbers
    if (typeof value === 'number') return value;
    
    // Handle strings
    if (typeof value === 'string') {
      const trimmed = value.trim();
      // Remove literal "null" or "undefined" strings
      if (trimmed.toLowerCase() === 'null' || trimmed.toLowerCase() === 'undefined') return '';
      return trimmed;
    }
    
    // Handle arrays
    if (Array.isArray(value)) {
      return value
        .map(item => normalizeValue(item))
        .filter(item => {
          // Remove empty objects, empty strings, null
          if (item === null || item === undefined || item === '') return false;
          if (typeof item === 'object' && Object.keys(item).length === 0) return false;
          return true;
        });
    }
    
    // Handle objects
    if (typeof value === 'object') {
      const normalized: any = {};
      for (const [key, val] of Object.entries(value)) {
        const normalizedVal = normalizeValue(val);
        // Only include non-empty values
        if (normalizedVal !== '' && normalizedVal !== null && normalizedVal !== undefined) {
          normalized[key] = normalizedVal;
        }
      }
      // Return null if object is empty after normalization
      return Object.keys(normalized).length > 0 ? normalized : null;
    }
    
    return value;
  };

  // Deep clone and normalize
  return normalizeValue(data);
}

// Normalize certification object
export function normalizeCertification(cert: any): any | null {
  if (!cert || !cert.type) return null;
  
  return {
    type: String(cert.type || '').trim(),
    state: String(cert.state || '').trim() || '',
    active: Boolean(cert.active)
  };
}

// Normalize job history object
export function normalizeJobHistory(job: any): any | null {
  if (!job || !job.company) return null;
  
  const normalized: any = {
    company: String(job.company || '').trim(),
    position: String(job.position || '').trim(),
    startDate: String(job.startDate || '').trim(),
    endDate: String(job.endDate || '').trim(),
    startingPay: String(job.startingPay || '').trim(),
    endingPay: String(job.endingPay || '').trim(),
    supervisorName: String(job.supervisorName || '').trim(),
    supervisorPhone: String(job.supervisorPhone || '').trim(),
    supervisorEmail: String(job.supervisorEmail || '').trim(),
    duties: String(job.duties || '').trim(),
    reasonForLeaving: String(job.reasonForLeaving || '').trim()
  };
  
  // Remove placeholder values
  if (normalized.supervisorEmail === 'na@na.com' || normalized.supervisorEmail === 'na@na') {
    normalized.supervisorEmail = '';
  }
  if (normalized.supervisorPhone === '000-000-0000' || normalized.supervisorPhone === '0000000000') {
    normalized.supervisorPhone = '';
  }
  
  return normalized;
}

// Normalize skills object (convert empty strings to null, keep numeric skill levels 0-5)
export function normalizeSkills(skills: any): any {
  if (!skills || typeof skills !== 'object') return {};
  
  const normalizeSkillSection = (section: any): any => {
    if (!section || typeof section !== 'object') return {};
    
    const normalized: any = {};
    for (const [key, value] of Object.entries(section)) {
      const val = String(value || '').trim();
      // Only include if it has a real skill level (0-5 numeric scale)
      // Skip empty strings, null, undefined, but keep "0" as it represents "no experience"
      if (val && val !== '' && val !== 'null' && val !== 'undefined') {
        // Convert to number for validation, then back to string for consistency
        const numVal = parseInt(val, 10);
        if (!isNaN(numVal) && numVal >= 0 && numVal <= 5) {
          normalized[key] = String(numVal); // Store as string "0" through "5"
        } else if (val !== '0') {
          // Keep non-numeric values (for backward compatibility with old "Some experience", etc.)
          normalized[key] = val;
        }
      }
    }
    return Object.keys(normalized).length > 0 ? normalized : null;
  };
  
  const normalized: any = {};
  
  if (skills.personalCare) {
    const personalCare = normalizeSkillSection(skills.personalCare);
    if (personalCare) normalized.personalCare = personalCare;
  }
  
  if (skills.medical) {
    const medical = normalizeSkillSection(skills.medical);
    if (medical) normalized.medical = medical;
  }
  
  if (skills.mobility) {
    const mobility = normalizeSkillSection(skills.mobility);
    if (mobility) normalized.mobility = mobility;
  }
  
  if (skills.specializedCare) {
    const specializedCare = normalizeSkillSection(skills.specializedCare);
    if (specializedCare) normalized.specializedCare = specializedCare;
  }
  
  return normalized;
}
