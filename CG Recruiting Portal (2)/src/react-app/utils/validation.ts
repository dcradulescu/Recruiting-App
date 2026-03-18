import { ValidationResult } from '@/shared/types';

/**
 * Validate name fields (first name, last name)
 */
export const validateName = (name: string, fieldName = 'Name'): ValidationResult => {
  const trimmed = name.trim();
  
  if (!trimmed) {
    return { isValid: false, message: `${fieldName} is required` };
  }
  
  if (trimmed.length < 2) {
    return { isValid: false, message: `${fieldName} must be at least 2 characters` };
  }
  
  if (trimmed.length > 50) {
    return { isValid: false, message: `${fieldName} cannot exceed 50 characters` };
  }
  
  // Check for invalid characters (numbers, special chars except apostrophe and hyphen)
  const nameRegex = /^[a-zA-Z\s'-]+$/;
  if (!nameRegex.test(trimmed)) {
    return { isValid: false, message: `${fieldName} can only contain letters, spaces, hyphens, and apostrophes` };
  }
  
  // Check for excessive spaces or special characters
  if (/\s{2,}/.test(trimmed)) {
    return { isValid: false, message: `${fieldName} cannot contain multiple consecutive spaces` };
  }
  
  if (/['-]{2,}/.test(trimmed)) {
    return { isValid: false, message: `${fieldName} cannot contain multiple consecutive hyphens or apostrophes` };
  }
  
  return { isValid: true };
};

/**
 * Validate email with comprehensive checks and suggestions
 */
export const validateEmail = (email: string): ValidationResult => {
  const trimmed = email.trim().toLowerCase();
  
  if (!trimmed) {
    return { isValid: false, message: 'Email address is required' };
  }
  
  // Check for spaces
  if (/\s/.test(trimmed)) {
    return { isValid: false, message: 'Email address cannot contain spaces' };
  }
  
  // Check basic format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(trimmed)) {
    return { isValid: false, message: 'Please enter a valid email address (e.g., name@example.com)' };
  }
  
  // Check for multiple @ symbols
  if ((trimmed.match(/@/g) || []).length > 1) {
    return { isValid: false, message: 'Email address can only contain one @ symbol' };
  }
  
  const [localPart, domain] = trimmed.split('@');
  
  // Validate local part (before @)
  if (localPart.length === 0) {
    return { isValid: false, message: 'Email address must have characters before the @ symbol' };
  }
  
  if (localPart.length > 64) {
    return { isValid: false, message: 'Email address is too long (max 64 characters before @)' };
  }
  
  // Validate domain part (after @)
  if (!domain || domain.length === 0) {
    return { isValid: false, message: 'Email address must have a domain after the @ symbol' };
  }
  
  const domainParts = domain.split('.');
  if (domainParts.length < 2) {
    return { isValid: false, message: 'Email domain must include a period (e.g., example.com)' };
  }
  
  // Check for valid domain extension
  const extension = domainParts[domainParts.length - 1];
  if (extension.length < 2) {
    return { isValid: false, message: 'Email domain extension must be at least 2 characters' };
  }
  
  // Check for common typos in popular domains
  const domainTypos: Record<string, string> = {
    'gmial.com': 'gmail.com',
    'gmai.com': 'gmail.com',
    'gmil.com': 'gmail.com',
    'yahooo.com': 'yahoo.com',
    'yaho.com': 'yahoo.com',
    'hotmial.com': 'hotmail.com',
    'hotmil.com': 'hotmail.com',
    'outlok.com': 'outlook.com',
    'outloo.com': 'outlook.com'
  };
  
  if (domainTypos[domain]) {
    return { 
      isValid: true, 
      suggestion: `Did you mean ${localPart}@${domainTypos[domain]}?` 
    };
  }
  
  // Suggest common domains for similar entries
  const commonDomains = ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'icloud.com', 'aol.com'];
  const suggestions = commonDomains.filter(d => {
    // Check if domain is close to a common domain (within 2 character edits)
    const domainStart = domain.slice(0, Math.min(4, domain.length));
    const commonStart = d.slice(0, Math.min(4, d.length));
    return domainStart === commonStart && d !== domain;
  });
  
  if (suggestions.length > 0) {
    return { 
      isValid: true, 
      suggestion: `Did you mean ${localPart}@${suggestions[0]}?` 
    };
  }
  
  return { isValid: true };
};

/**
 * Validate phone number with comprehensive checks
 */
export const validatePhone = (phone: string): ValidationResult => {
  const cleaned = phone.replace(/\D/g, '');
  
  if (!cleaned) {
    return { isValid: false, message: 'Phone number is required' };
  }
  
  // Must be exactly 10 digits (US format)
  if (cleaned.length < 10) {
    const remaining = 10 - cleaned.length;
    return { 
      isValid: false, 
      message: `Please enter ${remaining} more digit${remaining > 1 ? 's' : ''} (${cleaned.length}/10)` 
    };
  }
  
  if (cleaned.length > 10) {
    const extra = cleaned.length - 10;
    return { 
      isValid: false, 
      message: `Phone number has ${extra} too many digit${extra > 1 ? 's' : ''} (${cleaned.length}/10)` 
    };
  }
  
  // Check for invalid area codes (starts with 0 or 1)
  const areaCode = cleaned.slice(0, 3);
  if (areaCode[0] === '0' || areaCode[0] === '1') {
    return { isValid: false, message: 'Area code cannot start with 0 or 1' };
  }
  
  // Check for repeated digits (like 111-111-1111)
  if (/^(\d)\1{9}$/.test(cleaned)) {
    return { isValid: false, message: 'Phone number appears invalid (all same digits)' };
  }
  
  // Check for sequential digits (like 123-456-7890)
  const isSequential = cleaned.split('').every((digit, i) => 
    i === 0 || parseInt(digit) === (parseInt(cleaned[i - 1]) + 1) % 10
  );
  if (isSequential) {
    return { isValid: false, message: 'Phone number appears invalid (sequential digits)' };
  }
  
  return { isValid: true };
};

/**
 * Format phone number as (XXX) XXX-XXXX
 */
export const formatPhone = (phone: string): string => {
  const cleaned = phone.replace(/\D/g, '');
  
  if (cleaned.length === 0) return '';
  if (cleaned.length <= 3) return `(${cleaned}`;
  if (cleaned.length <= 6) return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3)}`;
  if (cleaned.length <= 10) return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6)}`;
  
  // If more than 10 digits, only use first 10
  return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6, 10)}`;
};


