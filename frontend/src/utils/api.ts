/**
 * API client utilities with authentication
 */

import { STORAGE_KEYS } from '@constants/app.constants';

interface RequestOptions extends RequestInit {
  requiresAuth?: boolean;
}

class ApiClient {
  private getAuthToken(): string | null {
    return localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
  }

  private getHeaders(requiresAuth: boolean = true): HeadersInit {
    const headers: HeadersInit = {
      'Content-Type': 'application/json'
    };

    if (requiresAuth) {
      const token = this.getAuthToken();
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
    }

    return headers;
  }

  async request<T>(url: string, options: RequestOptions = {}): Promise<T> {
    const { requiresAuth = true, ...fetchOptions } = options;

    const config: RequestInit = {
      ...fetchOptions,
      headers: {
        ...this.getHeaders(requiresAuth),
        ...fetchOptions.headers
      }
    };

    const response = await fetch(url, config);

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Request failed' }));
      throw new Error(error.error || `HTTP Error: ${response.status}`);
    }

    // Handle 204 No Content
    if (response.status === 204) {
      return {} as T;
    }

    return response.json();
  }

  async get<T>(url: string, requiresAuth: boolean = true): Promise<T> {
    return this.request<T>(url, { method: 'GET', requiresAuth });
  }

  async post<T>(url: string, data?: any, requiresAuth: boolean = true): Promise<T> {
    return this.request<T>(url, {
      method: 'POST',
      body: JSON.stringify(data),
      requiresAuth
    });
  }

  async put<T>(url: string, data: any, requiresAuth: boolean = true): Promise<T> {
    return this.request<T>(url, {
      method: 'PUT',
      body: JSON.stringify(data),
      requiresAuth
    });
  }

  async delete<T>(url: string, requiresAuth: boolean = true): Promise<T> {
    return this.request<T>(url, { method: 'DELETE', requiresAuth });
  }

  async upload<T>(url: string, formData: FormData, requiresAuth: boolean = true): Promise<T> {
    const token = this.getAuthToken();
    const headers: HeadersInit = {};

    if (requiresAuth && token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(url, {
      method: 'POST',
      headers,
      body: formData
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Upload failed' }));
      throw new Error(error.error || `HTTP Error: ${response.status}`);
    }

    return response.json();
  }
}

export const apiClient = new ApiClient();
