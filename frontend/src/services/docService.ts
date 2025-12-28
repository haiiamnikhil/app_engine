import { apiClient } from '@utils/api';
import { APP_ENDPOINTS } from '@constants/api.constants';
import type { DocumentationResponse } from '../types/documentation.types';

export const docService = {
  getDocumentation: async (appId: number, version: string): Promise<DocumentationResponse> => {
    return apiClient.get<DocumentationResponse>(APP_ENDPOINTS.VERSION_DOCS(appId, version));
  },

  saveDocumentation: async (appId: number, _version: string, content: string): Promise<DocumentationResponse> => {
    return apiClient.put<DocumentationResponse>(APP_ENDPOINTS.APP_DOCUMENTATION(appId), { content });
  },

  getAppDocumentation: async (appId: number): Promise<DocumentationResponse> => {
    return apiClient.get<DocumentationResponse>(APP_ENDPOINTS.APP_DOCUMENTATION(appId));
  },

  updateAppDocumentation: async (appId: number, content: string): Promise<DocumentationResponse> => {
    return apiClient.put<DocumentationResponse>(APP_ENDPOINTS.APP_DOCUMENTATION(appId), { content });
  }
};
