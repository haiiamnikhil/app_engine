/**
 * Application related types
 */

export interface Application {
  id: string;
  name: string;
  description: string;
  owner_id: string;
  owner_name?: string;
  created_at: string;
  updated_at: string;
  shared_with?: string[];
  status?: 'running' | 'stopped' | 'failed' | 'deploying';
  price?: number;
  coupon_code?: string;
  type?: 'application' | 'module';
  versions_count?: number;
}

export interface Version {
  id: string;
  application_id: string;
  version_number: string;
  file_path: string;
  uploaded_at: string;
  size: number;
  has_documentation?: boolean;
  is_github_clone?: boolean;
  github_repo_url?: string;
  commit_hash?: string;
}

export interface VersionFile {
  path: string;
  size: number;
}

export interface FileContent {
  content: string;
}

export interface ShareApplicationData {
  email: string;
}

export interface CreateApplicationData {
  name: string;
  description: string;
  owner_id: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  size: number;
  pages: number;
}
