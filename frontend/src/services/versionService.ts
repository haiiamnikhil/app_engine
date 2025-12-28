import { apiClient } from '@utils/api';
import { APP_ENDPOINTS } from '@constants/api.constants';
import type { Version, VersionFile, FileContent } from '../types/application.types';

export const versionService = {
  getVersions: async (appId: string): Promise<Version[]> => {
    return apiClient.get<Version[]>(APP_ENDPOINTS.APP_VERSIONS(appId));
  },

  uploadVersion: async (appId: string, formData: FormData): Promise<Version> => {
    return apiClient.upload<Version>(APP_ENDPOINTS.UPLOAD_VERSION(appId), formData);
  },

  deleteVersion: async (appId: string, versionId: string): Promise<void> => {
    return apiClient.delete<void>(APP_ENDPOINTS.VERSION_BY_ID(appId, versionId));
  },

  getFiles: async (appId: string, versionId: string): Promise<VersionFile[]> => {
    return apiClient.get<VersionFile[]>(APP_ENDPOINTS.VERSION_FILES(appId, versionId));
  },

  getFileContent: async (appId: string, versionId: string, path: string): Promise<FileContent> => {
    return apiClient.get<FileContent>(APP_ENDPOINTS.VERSION_FILE_CONTENT(appId, versionId, encodeURIComponent(path)));
  },

  downloadVersion: async (appId: string, versionId: string): Promise<void> => {
    const url = APP_ENDPOINTS.DOWNLOAD_VERSION(appId, versionId);
    window.open(url, '_blank');
  },

  getVersionDiff: async (appId: string, versionId: string, otherVersionId: string): Promise<{ added: string[], removed: string[], modified: string[] }> => {
    return apiClient.get(APP_ENDPOINTS.VERSION_DIFF(appId, versionId, otherVersionId));
  },


  deleteVersionFile: async (appId: string, versionId: string, filePath: string): Promise<void> => {
    return apiClient.delete(APP_ENDPOINTS.VERSION_FILES_DELETE(appId, versionId) + `?file_path=${encodeURIComponent(filePath)}`);
  },

  mergeVersions: async (
    applicationId: string,
    baseVersionId: string,
    sourceVersionIds: string[],
    newVersionNumber: string,
    username: string
  ): Promise<Version> => {
    return apiClient.post<Version>(
      `/applications/${applicationId}/versions/merge`,
      {
        base_version_id: baseVersionId,
        source_version_ids: sourceVersionIds,
        new_version_number: newVersionNumber,
        username,
      }
    );
  }
};
