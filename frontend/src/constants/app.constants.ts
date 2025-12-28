/**
 * Application-wide constants
 */

export const APP_NAME = 'App Engine Platform';
export const APP_VERSION = '1.0.0';

// Storage keys
export const STORAGE_KEYS = {
  AUTH_TOKEN: 'auth_token',
  USER_DATA: 'user_data',
  THEME: 'theme'
} as const;

// Pagination
export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 20,
  DEFAULT_PAGE: 1
} as const;

// File upload
export const FILE_UPLOAD = {
  MAX_SIZE_MB: 50,
  ALLOWED_TYPES: ['.zip'],
  MAX_SIZE_BYTES: 50 * 1024 * 1024
} as const;

// User roles
export const USER_ROLES = {
  ADMIN: 'admin',
  VIEWER: 'viewer',
  DEVELOPER: 'developer'
} as const;
