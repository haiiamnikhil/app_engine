/**
 * Notification related types
 */

export interface Notification {
  id: number;
  user_id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  message: string;
  read: boolean;
  created_at: string;
}

export type NotificationType = 'success' | 'error' | 'info';

export interface NotificationPreference {
  email_new_version: boolean;
  email_app_share: boolean;
  browser_deployment: boolean;
  email_deployment_success?: boolean;
  email_deployment_failed?: boolean;
  email_new_login?: boolean;
}
