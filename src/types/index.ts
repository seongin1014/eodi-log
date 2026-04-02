import type { OAuthProvider } from '../constants/providers';

export interface LoginRecord {
  id: number;
  service_name: string;
  service_url: string | null;
  oauth_provider: OAuthProvider;
  account_email: string | null;
  memo: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreateLoginRecord {
  service_name: string;
  service_url?: string;
  oauth_provider: OAuthProvider;
  account_email?: string;
  memo?: string;
}

export interface UpdateLoginRecord {
  service_name?: string;
  service_url?: string | null;
  oauth_provider?: OAuthProvider;
  account_email?: string | null;
  memo?: string | null;
}
