import { apiClient } from '@/lib/api-client';
import type { AuthMode, Session } from './types';

type AuthValues = { name?: string; email: string; password: string };
type AuthResponse = {
  token?: string;
  accessToken?: string;
  access_token?: string;
  jwt?: string;
  user?: Session['user'];
  data?: AuthResponse;
};

export async function authenticate(mode: AuthMode, values: AuthValues): Promise<Session> {
  const { data } = await apiClient.post<AuthResponse>(`/auth/${mode}`, values);
  const payload = data.data ?? data;
  const token = payload.token ?? payload.accessToken ?? payload.access_token ?? payload.jwt;
  if (!token) throw new Error('لم يرجع الخادم رمز تسجيل الدخول.');

  return {
    token,
    user: payload.user ?? {
      name: values.name || values.email.split('@')[0],
      email: values.email,
    },
  };
}
