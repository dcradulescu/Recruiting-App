/**
 * Utility functions to parse compound interview responses
 */

/**
 * Parse last name and maiden name/aliases from Q0
 */
export function parseLastNameAndAliases(response: string): { 
  lastName: string; 
  maidenName: string;
  aliases: string;
} {
  const parts = response.split(/(?:maiden name|previous name|also|used to be|was)/i);
  const lastName = parts[0].trim();
  const maidenName = parts.length > 1 ? parts[1].trim() : '';
  const aliases = maidenName;
  
  return { lastName, maidenName, aliases };
}

/**
 * Parse contact info from Q1: cell phone, email, home phone, DOB
 */
export function parseContactInfo(response: string): { 
  cellPhone: string; 
  email: string;
  homePhone: string;
  birthDate: string;
} {
  let cellPhone = '';
  let email = '';
  let homePhone = '';
  let birthDate = '';
  
  // Extract phone numbers (looking for multiple)
  const phoneMatches = response.matchAll(/(\d{3}[-.\s]?\d{3}[-.\s]?\d{4}|\d{10})/g);
  const phones = Array.from(phoneMatches).map(m => m[1].replace(/[-.\s]/g, ''));
  
  if (phones.length > 0) cellPhone = phones[0];
  if (phones.length > 1) homePhone = phones[1];
  
  // Extract email
  const emailMatch = response.match(/([a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+\.[a-zA-Z0-9_-]+)/i);
  if (emailMatch) {
    email = emailMatch[1];
  }
  
  // Extract date of birth (various formats)
  const dateMatch = response.match(/(\d{1,2}[-\/]\d{1,2}[-\/]\d{2,4})/);
  if (dateMatch) {
    birthDate = dateMatch[1];
  }
  
  return { cellPhone, email, homePhone, birthDate };
}

/**
 * Parse full address from compound response
 * Example: "123 Main Street, Charleston, South Carolina, 29401"
 */
export function parseAddress(response: string): { 
  street: string; 
  city: string; 
  state: string; 
  zip: string; 
} {
  let street = '';
  let city = '';
  let state = '';
  let zip = '';
  
  // Extract ZIP code (5 digits)
  const zipMatch = response.match(/\b(\d{5})\b/);
  if (zipMatch) {
    zip = zipMatch[1];
  }
  
  // State abbreviations map
  const stateMap: { [key: string]: string } = {
    'alabama': 'AL', 'alaska': 'AK', 'arizona': 'AZ', 'arkansas': 'AR',
    'california': 'CA', 'colorado': 'CO', 'connecticut': 'CT', 'delaware': 'DE',
    'florida': 'FL', 'georgia': 'GA', 'hawaii': 'HI', 'idaho': 'ID',
    'illinois': 'IL', 'indiana': 'IN', 'iowa': 'IA', 'kansas': 'KS',
    'kentucky': 'KY', 'louisiana': 'LA', 'maine': 'ME', 'maryland': 'MD',
    'massachusetts': 'MA', 'michigan': 'MI', 'minnesota': 'MN', 'mississippi': 'MS',
    'missouri': 'MO', 'montana': 'MT', 'nebraska': 'NE', 'nevada': 'NV',
    'new hampshire': 'NH', 'new jersey': 'NJ', 'new mexico': 'NM', 'new york': 'NY',
    'north carolina': 'NC', 'north dakota': 'ND', 'ohio': 'OH', 'oklahoma': 'OK',
    'oregon': 'OR', 'pennsylvania': 'PA', 'rhode island': 'RI', 'south carolina': 'SC',
    'south dakota': 'SD', 'tennessee': 'TN', 'texas': 'TX', 'utah': 'UT',
    'vermont': 'VT', 'virginia': 'VA', 'washington': 'WA', 'west virginia': 'WV',
    'wisconsin': 'WI', 'wyoming': 'WY'
  };
  
  // Extract state (look for full name or abbreviation)
  const stateLower = response.toLowerCase();
  for (const [fullName, abbr] of Object.entries(stateMap)) {
    if (stateLower.includes(fullName)) {
      state = abbr;
      break;
    }
  }
  
  // If no full name found, look for abbreviation
  if (!state) {
    const stateMatch = response.match(/\b([A-Z]{2})\b/);
    if (stateMatch) {
      state = stateMatch[1];
    }
  }
  
  // Parse the rest as street and city
  // Split by commas and extract parts
  const parts = response.split(',').map(p => p.trim());
  if (parts.length >= 1) {
    street = parts[0];
  }
  if (parts.length >= 2) {
    city = parts[1];
  }
  
  return { street, city, state, zip };
}

/**
 * Parse education and certifications from compound response
 */
export function parseEducationAndCerts(response: string): { 
  education: string; 
  certifications: string; 
} {
  const educationLevels = [
    'junior high', '9th grade', '10th grade', '11th grade', '12th grade',
    'high school', 'ged', 'some college', 'associates', 'bachelor', 'master', 'phd'
  ];
  
  const certTypes = ['cna', 'lpn', 'rn', 'pca', 'pct', 'med tech', 'cpr', 'bls', 'first aid', 'osha'];
  
  let education = '';
  let certifications = '';
  
  const responseLower = response.toLowerCase();
  
  // Find education level
  for (const level of educationLevels) {
    if (responseLower.includes(level)) {
      education = level;
      break;
    }
  }
  
  // Find certifications
  const foundCerts: string[] = [];
  for (const cert of certTypes) {
    if (responseLower.includes(cert)) {
      foundCerts.push(cert.toUpperCase());
    }
  }
  
  if (foundCerts.length > 0) {
    certifications = foundCerts.join(', ');
  } else if (responseLower.includes('no') || responseLower.includes('none')) {
    certifications = 'None';
  }
  
  return { education, certifications };
}



/**
 * Parse shift preference and employment type from compound response
 */
export function parseShiftAndType(response: string): { 
  shift: string; 
  employmentType: string; 
} {
  const responseLower = response.toLowerCase();
  
  let shift = 'Flexible';
  if (responseLower.includes('day')) {
    shift = 'Days';
  } else if (responseLower.includes('night')) {
    shift = 'Nights';
  } else if (responseLower.includes('flexible') || responseLower.includes('either')) {
    shift = 'Flexible';
  }
  
  let employmentType = 'Unknown';
  if (responseLower.includes('full')) {
    employmentType = 'Full Time';
  } else if (responseLower.includes('part')) {
    employmentType = 'Part Time';
  }
  
  return { shift, employmentType };
}

/**
 * Parse criminal history from compound response
 */
export function parseCriminalHistory(response: string): { 
  hasCriminalRecord: string; 
  criminalDetails: string; 
} {
  const responseLower = response.toLowerCase();
  
  let hasCriminalRecord = 'No';
  let criminalDetails = '';
  
  if (responseLower.includes('yes') || responseLower.includes('convicted')) {
    hasCriminalRecord = 'Yes';
    // Extract everything after "yes" or after common phrases
    criminalDetails = response.replace(/^(yes|yeah|yep)[,\s]*/i, '').trim();
  } else if (responseLower.includes('no') || responseLower.includes('never')) {
    hasCriminalRecord = 'No';
    criminalDetails = '';
  }
  
  return { hasCriminalRecord, criminalDetails };
}

/**
 * Parse SC/NY residency from Q5
 */
export function parseResidency(response: string): {
  livedInSC12Months: string;
  livedInNY: string;
} {
  const responseLower = response.toLowerCase();
  
  // Look for SC answer first
  let livedInSC12Months = 'Unknown';
  if (responseLower.match(/sc|south carolina.*yes/i) || responseLower.startsWith('yes')) {
    livedInSC12Months = 'Yes';
  } else if (responseLower.match(/sc|south carolina.*no/i)) {
    livedInSC12Months = 'No';
  }
  
  // Look for NY answer
  let livedInNY = 'No';
  if (responseLower.match(/ny|new york.*yes/i) || (responseLower.includes('and yes') || responseLower.includes('yes and'))) {
    livedInNY = 'Yes';
  } else if (responseLower.match(/ny|new york.*no/i)) {
    livedInNY = 'No';
  }
  
  return { livedInSC12Months, livedInNY };
}

/**
 * Parse emergency contact from Q6
 */
export function parseEmergencyContact(response: string): {
  emergencyFirstName: string;
  emergencyLastName: string;
  emergencyPhone: string;
  emergencyRelationship: string;
} {
  const words = response.split(/\s+/);
  let emergencyFirstName = '';
  let emergencyLastName = '';
  let emergencyPhone = '';
  let emergencyRelationship = '';
  
  // Extract phone
  const phoneMatch = response.match(/(\d{3}[-.\s]?\d{3}[-.\s]?\d{4}|\d{10})/);
  if (phoneMatch) {
    emergencyPhone = phoneMatch[1].replace(/[-.\s]/g, '');
  }
  
  // Extract relationship keywords
  const relationships = ['spouse', 'husband', 'wife', 'mother', 'father', 'parent', 'sister', 'brother', 'sibling', 'daughter', 'son', 'friend', 'partner', 'cousin', 'aunt', 'uncle', 'neighbor'];
  const responseLower = response.toLowerCase();
  for (const rel of relationships) {
    if (responseLower.includes(rel)) {
      emergencyRelationship = rel.charAt(0).toUpperCase() + rel.slice(1);
      break;
    }
  }
  
  // Try to extract first/last name (first two words typically)
  if (words.length >= 2) {
    emergencyFirstName = words[0];
    emergencyLastName = words[1];
  }
  
  return { emergencyFirstName, emergencyLastName, emergencyPhone, emergencyRelationship };
}

/**
 * Parse transportation and pay from Q7
 */
export function parseTransportAndPay(response: string): {
  ownsVehicle: string;
  desiredHourlyPay: string;
} {
  const responseLower = response.toLowerCase();
  
  let ownsVehicle = 'Unknown';
  if (responseLower.includes('yes') || responseLower.includes('have') || responseLower.includes('own')) {
    ownsVehicle = 'Yes';
  } else if (responseLower.includes('no') || responseLower.includes("don't")) {
    ownsVehicle = 'No';
  }
  
  let desiredHourlyPay = '';
  const payMatch = response.match(/\$?(\d+(?:\.\d{2})?)/);
  if (payMatch) {
    desiredHourlyPay = `$${payMatch[1]}`;
  }
  
  return { ownsVehicle, desiredHourlyPay };
}

/**
 * Parse education, experience, and certifications from Q8
 */
export function parseEducationExperienceCerts(response: string): {
  lastYearSchool: string;
  yearsExperience: string;
  cert1: string;
  cert1State: string;
  cert1Active: string;
  cert2: string;
  cert2State: string;
  cert2Active: string;
  cert3: string;
  cert3State: string;
  cert3Active: string;
  cert4: string;
  cert4State: string;
  cert4Active: string;
} {
  const responseLower = response.toLowerCase();
  
  // Education levels
  const educationLevels = [
    { key: 'junior high', value: 'Junior High' },
    { key: '9th grade', value: '9th Grade' },
    { key: '10th grade', value: '10th Grade' },
    { key: '11th grade', value: '11th Grade' },
    { key: '12th grade', value: '12th Grade' },
    { key: 'high school', value: 'High School Diploma' },
    { key: 'ged', value: 'GED' },
    { key: 'some college', value: 'Some College' },
    { key: 'associates', value: 'Associates Degree' },
    { key: 'bachelor', value: 'Bachelor Degree' },
    { key: 'master', value: 'Master Degree' },
    { key: 'phd', value: 'PhD' }
  ];
  
  let lastYearSchool = '';
  for (const level of educationLevels) {
    if (responseLower.includes(level.key)) {
      lastYearSchool = level.value;
      break;
    }
  }
  
  // Years of experience
  let yearsExperience = '';
  const yearsMatch = response.match(/(\d+)\s*(?:year|yr)/i);
  if (yearsMatch) {
    yearsExperience = yearsMatch[1];
  }
  
  // Certifications
  const certTypes = [
    { key: 'cna', value: 'CNA' },
    { key: 'lpn', value: 'LPN' },
    { key: 'rn', value: 'RN' },
    { key: 'pca', value: 'PCA' },
    { key: 'pct', value: 'PCT' },
    { key: 'med tech', value: 'Med Tech' },
    { key: 'cpr', value: 'CPR' },
    { key: 'bls', value: 'BLS' },
    { key: 'first aid', value: 'First Aid' },
    { key: 'osha', value: 'OSHA' }
  ];
  
  const foundCerts: Array<{ type: string; state: string; active: string }> = [];
  
  for (const cert of certTypes) {
    if (responseLower.includes(cert.key)) {
      // Try to find state mentioned near this cert
      const stateMatch = response.match(new RegExp(`${cert.key}.*?\\b([A-Z]{2})\\b`, 'i'));
      const state = stateMatch ? stateMatch[1].toUpperCase() : 'SC';
      
      // Try to determine if active/expired
      const certSection = response.substring(response.toLowerCase().indexOf(cert.key));
      const active = certSection.toLowerCase().includes('expired') ? 'No' : 'Yes';
      
      foundCerts.push({ type: cert.value, state, active });
    }
  }
  
  return {
    lastYearSchool,
    yearsExperience,
    cert1: foundCerts[0]?.type || '',
    cert1State: foundCerts[0]?.state || '',
    cert1Active: foundCerts[0]?.active || '',
    cert2: foundCerts[1]?.type || '',
    cert2State: foundCerts[1]?.state || '',
    cert2Active: foundCerts[1]?.active || '',
    cert3: foundCerts[2]?.type || '',
    cert3State: foundCerts[2]?.state || '',
    cert3Active: foundCerts[2]?.active || '',
    cert4: foundCerts[3]?.type || '',
    cert4State: foundCerts[3]?.state || '',
    cert4Active: foundCerts[3]?.active || ''
  };
}

/**
 * Parse skill ratings from grouped skill questions Q10-15
 * Returns 0-5 numeric ratings
 */
export function parseSkillRatings(response: string): string[] {
  const ratings: string[] = [];
  
  // Extract all numbers 0-5
  const matches = response.matchAll(/\b([0-5])\b/g);
  for (const match of matches) {
    ratings.push(match[1]);
  }
  
  return ratings;
}

/**
 * Parse caregiver preferences from Q16
 */
export function parseCaregiverPreferences(response: string): {
  caregiverCategory: string;
  lightHousekeeping: string;
  doNotWorkWith: string;
} {
  const responseLower = response.toLowerCase();
  
  let caregiverCategory = '';
  if (responseLower.includes('companion')) {
    caregiverCategory = 'Companion Care';
  } else if (responseLower.includes('personal')) {
    caregiverCategory = 'Personal Care';
  } else if (responseLower.includes('total')) {
    caregiverCategory = 'Total Care';
  }
  
  let lightHousekeeping = 'Yes';
  if (responseLower.includes('no housekeeping') || responseLower.includes("don't want to") || responseLower.includes('not willing')) {
    lightHousekeeping = 'No';
  }
  
  // Extract things they don't want to work with
  let doNotWorkWith = '';
  if (responseLower.includes('pets') || responseLower.includes('dogs') || responseLower.includes('cats')) {
    doNotWorkWith = 'Pets';
  }
  if (responseLower.includes('smok')) {
    doNotWorkWith = doNotWorkWith ? doNotWorkWith + ', Smoking' : 'Smoking';
  }
  
  return { caregiverCategory, lightHousekeeping, doNotWorkWith };
}

/**
 * Parse TB test and accommodations from Q17
 */
export function parseTBAndAccommodations(response: string): {
  negativeTBTest: string;
  accommodationNeeded: string;
  accommodationDetails: string;
} {
  const responseLower = response.toLowerCase();
  
  let negativeTBTest = 'No';
  if (responseLower.includes('yes') || responseLower.includes('negative')) {
    negativeTBTest = 'Yes';
  }
  
  let accommodationNeeded = 'No';
  let accommodationDetails = '';
  if (responseLower.includes('need') || responseLower.includes('accommodation') || responseLower.includes('disability')) {
    accommodationNeeded = 'Yes';
    accommodationDetails = response;
  }
  
  return { negativeTBTest, accommodationNeeded, accommodationDetails };
}

/**
 * Parse work history from Q18 and Q19
 */
export function parseWorkHistory(response: string): {
  company: string;
  position: string;
  startDate: string;
  endDate: string;
  startingPay: string;
  endingPay: string;
  supervisorName: string;
  supervisorPhone: string;
} {
  const words = response.split(/\s+/);
  
  // Extract company (first few words often)
  let company = words.slice(0, 3).join(' ');
  
  // Extract position/title
  let position = '';
  const positionKeywords = ['caregiver', 'aide', 'assistant', 'nurse', 'cna', 'manager', 'supervisor'];
  for (const keyword of positionKeywords) {
    if (response.toLowerCase().includes(keyword)) {
      position = keyword.charAt(0).toUpperCase() + keyword.slice(1);
      break;
    }
  }
  
  // Extract dates (MM/YYYY or YYYY format)
  const dateMatches = Array.from(response.matchAll(/(\d{1,2}\/?\d{2,4})/g));
  const startDate = dateMatches[0] ? dateMatches[0][1] : '';
  const endDate = dateMatches[1] ? dateMatches[1][1] : 'Present';
  
  // Extract pay rates
  const payMatches = Array.from(response.matchAll(/\$?(\d+(?:\.\d{2})?)/g));
  const startingPay = payMatches[0] ? `$${payMatches[0][1]}` : '';
  const endingPay = payMatches[1] ? `$${payMatches[1][1]}` : startingPay;
  
  // Extract supervisor name (look for name patterns)
  let supervisorName = '';
  const nameMatch = response.match(/supervisor[:\s]+([A-Z][a-z]+\s+[A-Z][a-z]+)/i);
  if (nameMatch) {
    supervisorName = nameMatch[1];
  }
  
  // Extract phone
  let supervisorPhone = '';
  const phoneMatch = response.match(/(\d{3}[-.\s]?\d{3}[-.\s]?\d{4}|\d{10})/);
  if (phoneMatch) {
    supervisorPhone = phoneMatch[1].replace(/[-.\s]/g, '');
  }
  
  return {
    company,
    position,
    startDate,
    endDate,
    startingPay,
    endingPay,
    supervisorName,
    supervisorPhone
  };
}

/**
 * Parse citizenship and consent from Q21
 */
export function parseCitizenshipAndConsent(response: string): {
  isUSCitizen: string;
  consentBackgroundCheck: string;
} {
  const responseLower = response.toLowerCase();
  
  const isUSCitizen = responseLower.includes('yes') || responseLower.includes('authorized') ? 'Yes' : 'No';
  const consentBackgroundCheck = responseLower.includes('yes') || responseLower.includes('consent') ? 'Yes' : 'No';
  
  return { isUSCitizen, consentBackgroundCheck };
}
