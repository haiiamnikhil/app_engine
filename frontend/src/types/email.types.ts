/**
 * Email related types
 */

export interface Email {
  id: string;
  from_user_id: number;
  to_email: string;
  subject: string;
  body: string;
  folder: 'inbox' | 'sent' | 'drafts' | 'trash';
  read: boolean;
  starred: boolean;
  sent_at: string;
}

export interface EmailFormData {
  to: string;
  subject: string;
  message: string;
}

export type EmailFolder = 'inbox' | 'sent' | 'drafts' | 'trash';
