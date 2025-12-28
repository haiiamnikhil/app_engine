import { apiClient } from '@utils/api';
import { EMAIL_ENDPOINTS } from '@constants/api.constants';
import type { Email } from '../types/email.types';

export const emailService = {
  getEmails: async (userId: string, folder: string): Promise<Email[]> => {
    const url = `${EMAIL_ENDPOINTS.EMAILS}?user_id=${userId}&folder=${folder}`;
    return apiClient.get<Email[]>(url);
  },

  sendEmail: async (fromUserId: string, toEmail: string, subject: string, body: string): Promise<Email> => {
    return apiClient.post<Email>(EMAIL_ENDPOINTS.EMAILS, {
      from_user_id: fromUserId,
      to_email: toEmail,
      subject,
      body
    });
  },

  updateEmail: async (emailId: string, updates: Partial<Email>): Promise<Email> => {
    return apiClient.put<Email>(EMAIL_ENDPOINTS.EMAIL_BY_ID(Number(emailId)), updates);
  },

  deleteEmail: async (emailId: string, permanent: boolean = false): Promise<void> => {
    const url = `${EMAIL_ENDPOINTS.EMAIL_BY_ID(Number(emailId))}?permanent=${permanent}`;
    return apiClient.delete<void>(url);
  }
};
