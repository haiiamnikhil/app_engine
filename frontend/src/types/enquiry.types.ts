/**
 * Enquiry related types
 */

export interface Enquiry {
  id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: 'pending' | 'replied';
  created_at: string;
}

export type EnquiryStatus = 'pending' | 'replied';

export interface CreateEnquiryData {
  name: string;
  email: string;
  subject: string;
  message: string;
}
