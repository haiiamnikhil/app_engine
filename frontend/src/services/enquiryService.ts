import { apiClient } from '@utils/api';
import { ENQUIRY_ENDPOINTS } from '@constants/api.constants';
import type { Enquiry, CreateEnquiryData } from '../types/enquiry.types';

export const enquiryService = {
  submitEnquiry: async (name: string, email: string, subject: string, message: string): Promise<Enquiry> => {
    const data: CreateEnquiryData = { name, email, subject, message };
    return apiClient.post<Enquiry>(ENQUIRY_ENDPOINTS.ENQUIRIES, data);
  },

  getEnquiries: async (userId?: number): Promise<Enquiry[]> => {
    const url = userId 
      ? `${ENQUIRY_ENDPOINTS.ENQUIRIES}?user_id=${userId}`
      : ENQUIRY_ENDPOINTS.ENQUIRIES;
    return apiClient.get<Enquiry[]>(url);
  },

  updateEnquiry: async (enquiryId: number, status: string): Promise<Enquiry> => {
    return apiClient.put<Enquiry>(ENQUIRY_ENDPOINTS.ENQUIRY_BY_ID(enquiryId), { status });
  }
};
