/**
 * Field mapping system for transforming external data to internal schema
 */

interface FieldMapping {
  [externalField: string]: string; // maps external field name to internal field name
}

interface MappedData {
  [key: string]: any;
}

/**
 * Apply field mappings to transform external data to internal schema
 */
export function applyFieldMappings(
  data: any,
  mappings: FieldMapping
): MappedData {
  const result: MappedData = {};

  for (const [externalField, internalField] of Object.entries(mappings)) {
    // Handle nested field access (e.g., "contact.email" -> email)
    const value = getNestedValue(data, externalField);
    
    if (value !== undefined && value !== null) {
      result[internalField] = value;
    }
  }

  return result;
}

/**
 * Get nested value from object using dot notation
 */
function getNestedValue(obj: any, path: string): any {
  const keys = path.split('.');
  let current = obj;

  for (const key of keys) {
    if (current === null || current === undefined) {
      return undefined;
    }
    current = current[key];
  }

  return current;
}

/**
 * Merge multiple data sources with priority
 * Later sources override earlier ones
 */
export function mergeDataSources(...sources: MappedData[]): MappedData {
  const result: MappedData = {};

  for (const source of sources) {
    for (const [key, value] of Object.entries(source)) {
      // Only override if new value is not null/undefined
      if (value !== null && value !== undefined) {
        result[key] = value;
      }
    }
  }

  return result;
}

/**
 * Validate that critical fields are present
 */
export function validateCriticalFields(
  data: MappedData,
  criticalFields: string[] = ['email', 'phone_mobile']
): boolean {
  return criticalFields.some(field => 
    data[field] !== null && 
    data[field] !== undefined && 
    data[field] !== ''
  );
}

/**
 * Transform data types
 */
export function transformDataTypes(data: MappedData): MappedData {
  const result: MappedData = {};

  for (const [key, value] of Object.entries(data)) {
    if (value === null || value === undefined) {
      result[key] = null;
      continue;
    }

    // Boolean fields
    if (key.startsWith('is_') || key.startsWith('has_') || 
        key.includes('_certified') || key.includes('_completed') ||
        key === 'rate_negotiable' || key === 'willing_to_drive_client' ||
        key === 'open_to_live_in') {
      result[key] = coerceBoolean(value);
      continue;
    }

    // Numeric fields
    if (key.includes('_rate') || key.includes('_miles') || 
        key === 'years_experience' || key.endsWith('_bytes')) {
      result[key] = coerceNumber(value);
      continue;
    }

    // Date fields
    if (key.endsWith('_date') || key.endsWith('_at')) {
      result[key] = coerceDate(value);
      continue;
    }

    // Array fields (stored as JSON strings)
    if (key === 'certifications' || key === 'specializations' || 
        key === 'available_shifts' || key === 'available_days') {
      if (Array.isArray(value)) {
        result[key] = value.join(', ');
      } else {
        result[key] = value;
      }
      continue;
    }

    // Default: keep as string
    result[key] = String(value);
  }

  return result;
}

/**
 * Coerce value to boolean
 */
function coerceBoolean(value: any): boolean {
  if (typeof value === 'boolean') return value;
  if (typeof value === 'number') return value !== 0;
  if (typeof value === 'string') {
    const lower = value.toLowerCase().trim();
    return lower === 'true' || lower === 'yes' || lower === '1' || lower === 'y';
  }
  return false;
}

/**
 * Coerce value to number
 */
function coerceNumber(value: any): number | null {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') {
    const parsed = parseFloat(value.replace(/[^0-9.-]/g, ''));
    return isNaN(parsed) ? null : parsed;
  }
  return null;
}

/**
 * Coerce value to ISO date string
 */
function coerceDate(value: any): string | null {
  if (!value) return null;
  
  try {
    const date = new Date(value);
    if (isNaN(date.getTime())) return null;
    return date.toISOString();
  } catch {
    return null;
  }
}

/**
 * Extract additional data not in mappings
 */
export function extractAdditionalData(
  originalData: any,
  mappings: FieldMapping
): MappedData {
  const mappedFields = new Set(Object.keys(mappings));
  const additional: MappedData = {};

  for (const [key, value] of Object.entries(originalData)) {
    if (!mappedFields.has(key) && value !== null && value !== undefined) {
      additional[key] = value;
    }
  }

  return additional;
}

/**
 * Get default healthcare field mappings
 */
export function getDefaultHealthcareMappings(): FieldMapping {
  return {
    // Names
    firstName: 'first_name',
    first_name: 'first_name',
    lastName: 'last_name',
    last_name: 'last_name',
    fullName: 'full_name',
    full_name: 'full_name',
    name: 'full_name',
    
    // Contact
    email: 'email',
    phone: 'phone_mobile',
    phoneMobile: 'phone_mobile',
    phone_mobile: 'phone_mobile',
    cellPhone: 'phone_mobile',
    
    // Location
    city: 'city',
    state: 'state',
    zipCode: 'zip_code',
    zip_code: 'zip_code',
    zip: 'zip_code',
    
    // Experience
    yearsExperience: 'years_experience',
    years_experience: 'years_experience',
    experience: 'years_experience',
    
    // Certifications
    isCNA: 'is_cna',
    is_cna: 'is_cna',
    cnaLicense: 'cna_license_number',
    cna_license_number: 'cna_license_number',
    cnaState: 'cna_state',
    cna_state: 'cna_state',
    cprCertified: 'cpr_certified',
    cpr_certified: 'cpr_certified',
    blsCertified: 'bls_certified',
    bls_certified: 'bls_certified',
    firstAidCertified: 'first_aid_certified',
    first_aid_certified: 'first_aid_certified',
    
    // Pay & Availability
    desiredHourlyRate: 'desired_hourly_rate',
    desired_hourly_rate: 'desired_hourly_rate',
    hourlyRate: 'desired_hourly_rate',
    availableShifts: 'available_shifts',
    available_shifts: 'available_shifts',
    availability: 'available_shifts',
    
    // Additional
    certifications: 'specializations',
    specializations: 'specializations',
    skills: 'specializations',
  };
}
