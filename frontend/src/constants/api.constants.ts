/**
 * API Constants
 * 
 * All API-related constants loaded from environment variables.
 */

// Base URLs from environment
export const AUTH_API_BASE_URL = import.meta.env.VITE_AUTH_API_URL || 'http://localhost:5000';
export const APP_ENGINE_API_BASE_URL = import.meta.env.VITE_APP_ENGINE_API_URL || 'http://localhost:5001';

// App Configuration
export const APP_NAME = import.meta.env.VITE_APP_NAME || 'App Engine Platform';
export const APP_VERSION = import.meta.env.VITE_APP_VERSION || '1.0.0';

// Upload Configuration
export const MAX_FILE_SIZE = parseInt(import.meta.env.VITE_MAX_FILE_SIZE || '52428800'); // 50MB
export const ALLOWED_FILE_TYPES = import.meta.env.VITE_ALLOWED_FILE_TYPES?.split(',') || ['.zip'];

// Feature Flags
export const ENABLE_DEBUG = import.meta.env.VITE_ENABLE_DEBUG === 'true';

// Upload Configuration
export const ALLOWED_SOURCE_EXTENSIONS = [
  '.py', '.java', '.js', '.jsx', '.ts', '.tsx',
  '.go', '.rs', '.rb', '.php', '.cpp', '.c', '.h',
  '.cs', '.kt', '.swift', '.scala', '.r', '.m', '.sh',
  '.json', '.yaml', '.yml', '.md', '.txt', '.gitignore',
  '.env.example', '.cfg', '.conf', '.ini'
];

export const MAX_INDIVIDUAL_FILE_SIZE = 5 * 1024 * 1024; // 5MB
export const MAX_TOTAL_UPLOAD_SIZE = 50 * 1024 * 1024; // 50MB
export const BLOCKED_EXTENSIONS = ['.exe', '.dll', '.so', '.bin', '.db', '.sqlite'];

// API Endpoints - Auth Service
export const AUTH_ENDPOINTS = {
  REGISTER: `${AUTH_API_BASE_URL}/auth/register`,
  LOGIN: `${AUTH_API_BASE_URL}/auth/login`,
  GET_USER: `${AUTH_API_BASE_URL}/auth/user`,
  UPDATE_USER: `${AUTH_API_BASE_URL}/auth/user`,
} as const;

// API Endpoints - App Engine Service
export const APP_ENGINE_ENDPOINTS = {
  // Applications
  APPLICATIONS: `${APP_ENGINE_API_BASE_URL}/applications`,
  APPLICATION_BY_ID: (id: number) => `${APP_ENGINE_API_BASE_URL}/applications/${id}`,
  
  // Versions
  VERSIONS: (appId: number) => `${APP_ENGINE_API_BASE_URL}/applications/${appId}/versions`,
  VERSION_BY_ID: (appId: number, versionId: number) => 
    `${APP_ENGINE_API_BASE_URL}/applications/${appId}/versions/${versionId}`,
  
  // Documentation
  DOCUMENTATION: (appId: number) => `${APP_ENGINE_API_BASE_URL}/documentation/${appId}`,
  
  // Settings
  API_KEYS: `${APP_ENGINE_API_BASE_URL}/settings/api-keys`,
  NOTIFICATION_PREFERENCES: `${APP_ENGINE_API_BASE_URL}/settings/notification-preferences`,
  
  // Stats
  STATS: (userId: number) => `${APP_ENGINE_API_BASE_URL}/stats/${userId}`,
  
  // Email
  EMAILS: `${APP_ENGINE_API_BASE_URL}/emails`,
  EMAIL_BY_ID: (emailId: number) => `${APP_ENGINE_API_BASE_URL}/emails/${emailId}`,
  
  // Enquiry
  ENQUIRIES: `${APP_ENGINE_API_BASE_URL}/enquiries`,
  
  // Notifications
  NOTIFICATIONS: `${APP_ENGINE_API_BASE_URL}/notifications`,
  NOTIFICATION_BY_ID: (notificationId: number) => 
    `${APP_ENGINE_API_BASE_URL}/notifications/${notificationId}`,
} as const;

// Email endpoints
export const EMAIL_ENDPOINTS = {
  EMAILS: `${APP_ENGINE_API_BASE_URL}/emails`,
  EMAIL_BY_ID: (id: number) => `${APP_ENGINE_API_BASE_URL}/emails/${id}`
} as const;

// Enquiry endpoints
export const ENQUIRY_ENDPOINTS = {
  ENQUIRIES: `${APP_ENGINE_API_BASE_URL}/enquiries`,
  ENQUIRY_BY_ID: (id: number) => `${APP_ENGINE_API_BASE_URL}/enquiries/${id}`
} as const;

// Notification endpoints
export const NOTIFICATION_ENDPOINTS = {
  NOTIFICATIONS: `${APP_ENGINE_API_BASE_URL}/notifications`,
  NOTIFICATION_BY_ID: (id: number) => `${APP_ENGINE_API_BASE_URL}/notifications/${id}`,
  MARK_ALL_READ: `${APP_ENGINE_API_BASE_URL}/notifications/mark-all-read`,
  PREFERENCES: `${APP_ENGINE_API_BASE_URL}/notifications/preferences`
} as const;

// Settings endpoints
export const SETTINGS_ENDPOINTS = {
  API_KEYS: `${APP_ENGINE_API_BASE_URL}/api-keys`,
  API_KEY_BY_ID: (id: number) => `${APP_ENGINE_API_BASE_URL}/api-keys/${id}`,
  NOTIFICATION_PREFERENCES: `${APP_ENGINE_API_BASE_URL}/notifications/preferences`
} as const;

// Stats endpoints
export const STATS_ENDPOINTS = {
  USER_STATS: (userId: number) => `${APP_ENGINE_API_BASE_URL}/stats/user/${userId}`
} as const;

// Application endpoints (combining with existing endpoints for compatibility)
export const APP_ENDPOINTS = {
  APPLICATIONS: `${APP_ENGINE_API_BASE_URL}/api/applications`,
  APPLICATION_BY_ID: (id: string) => `${APP_ENGINE_API_BASE_URL}/api/applications/${id}`,
  SHARE_APPLICATION: (id: string) => `${APP_ENGINE_API_BASE_URL}/api/applications/${id}/share`,
  UPLOAD_VERSION: (id: string) => `${APP_ENGINE_API_BASE_URL}/api/applications/${id}/upload`,
  APP_VERSIONS: (id: string) => `${APP_ENGINE_API_BASE_URL}/api/applications/${id}/versions`,
  VERSION_BY_ID: (appId: string, versionId: string) => 
    `${APP_ENGINE_API_BASE_URL}/api/applications/${appId}/versions/${versionId}`,
  DOWNLOAD_VERSION: (appId: string, versionId: string) => 
    `${APP_ENGINE_API_BASE_URL}/api/applications/${appId}/versions/${versionId}/download`,
  VERSION_FILES: (appId: string, versionId: string) => 
    `${APP_ENGINE_API_BASE_URL}/api/applications/${appId}/versions/${versionId}/files`,
  VERSION_FILE_CONTENT: (appId: string, versionId: string, filePath: string) =>
    `${APP_ENGINE_API_BASE_URL}/api/applications/${appId}/versions/${versionId}/files/${filePath}`,
  VERSION_DOCS: (appId: string, version: string) =>
    `${APP_ENGINE_API_BASE_URL}/api/applications/${appId}/versions/${version}/docs`,
  APP_DOCUMENTATION: (appId: string) => 
    `${APP_ENGINE_API_BASE_URL}/api/applications/${appId}/documentation`,
  VERSION_DIFF: (appId: string, versionId: string, otherVersionId: string) => 
    `/applications/${appId}/versions/${versionId}/diff/${otherVersionId}`,
  VERSION_FILES_DELETE: (appId: string, versionId: string) => 
    `/applications/${appId}/versions/${versionId}/files`,
  VERSION_MERGE: (appId: string) => 
    `/applications/${appId}/versions/merge`,
  APP_STATS: (appId: number) => `${APP_ENGINE_API_BASE_URL}/api/applications/${appId}/stats`
} as const;
