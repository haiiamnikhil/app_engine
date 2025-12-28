/**
 * Settings related types
 */

/**
 * Settings related types
 */

export interface ApiKey {
  id: number;
  key: string;
  name: string;
  type: 'production' | 'test';
  owner_id: string;
  key_prefix?: string;
  created_at: string;
}

export type ApiKeyType = 'production' | 'test';

export interface CreateApiKeyData {
  name: string;
  type: ApiKeyType;
  owner_id: string;
}
