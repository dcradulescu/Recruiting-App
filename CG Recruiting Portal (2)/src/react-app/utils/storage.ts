import { SessionData } from '@/shared/types';

const SESSION_VERSION = 'v5';

const getStorageKey = (email: string): string => {
  return `angel_session_${SESSION_VERSION}_${email}`;
};

/**
 * Load session data from localStorage
 */
export const loadSession = (email: string): SessionData | null => {
  try {
    const key = getStorageKey(email);
    const data = localStorage.getItem(key);
    if (!data) return null;
    return JSON.parse(data) as SessionData;
  } catch (error) {
    console.error('Failed to load session:', error);
    return null;
  }
};

/**
 * Check if session exists for email
 */
export const hasSession = (email: string): boolean => {
  const key = getStorageKey(email);
  return localStorage.getItem(key) !== null;
};

/**
 * Clear session data
 */
export const clearSession = (email: string): void => {
  const key = getStorageKey(email);
  localStorage.removeItem(key);
};
