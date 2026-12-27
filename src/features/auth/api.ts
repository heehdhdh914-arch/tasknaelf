import { apiClient } from '@/lib/api-client';
import { isAxiosError } from 'axios';
import type { AuthMode, Session, User } from './types';

type AuthValues = { name?: string; email: string; password: string };
type ApiObject = Record<string, unknown>;

const tokenFields = [
  'token',
  'accessToken',
  'access_token',
  'jwt',
  'jwtToken',
  'jwt_token',
  'authToken',
];
const wrapperFields = ['data', 'result', 'session', 'auth', 'tokens'];

function asObject(value: unknown): ApiObject | null {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? (value as ApiObject)
    : null;
}

function findToken(value: unknown, depth = 0): string | null {
  if (depth > 4) return null;
  const object = asObject(value);
  if (!object) return null;

  for (const field of tokenFields) {
    const token = object[field];
    if (typeof token === 'string' && token.trim()) {
      return token.replace(/^Bearer\s+/i, '').trim();
    }
  }

  for (const field of wrapperFields) {
    const token = findToken(object[field], depth + 1);
    if (token) return token;
  }
  return null;
}

function findUser(value: unknown, values: AuthValues, depth = 0): Session['user'] {
  const object = asObject(value);
  if (object && depth < 4) {
    const candidate = asObject(object.user) ?? asObject(object.profile);
    if (candidate) {
      return {
        id: typeof candidate.id === 'string' ? candidate.id : undefined,
        role: typeof candidate.role === 'string' ? candidate.role : '',
        name: String(
          candidate.name ?? candidate.username ?? values.name ?? values.email.split('@')[0],
        ),
        email: String(candidate.email ?? values.email),
      };
    }
    for (const field of wrapperFields) {
      const nested = asObject(object[field]);
      if (nested) return findUser(nested, values, depth + 1);
    }
  }

  return { role: '', name: values.name || values.email.split('@')[0], email: values.email };
}

async function requestSession(
  mode: AuthMode,
  values: AuthValues,
  signal?: AbortSignal,
): Promise<Session | null> {
  const body = mode === 'login' ? { email: values.email, password: values.password } : values;
  const { data } = await apiClient.post<unknown>(`/auth/${mode}`, body, { signal });
  const token = findToken(data);
  if (!token) return null;
  const user = findUser(data, values);
  return { token, user: user.role ? user : await getProfile(signal, token) };
}

export async function authenticate(
  mode: AuthMode,
  values: AuthValues,
  signal?: AbortSignal,
): Promise<Session> {
  const session = await requestSession(mode, values, signal);
  if (session) return session;

  // Some register endpoints only create the account; the login endpoint issues the JWT.
  if (mode === 'register') {
    const loginSession = await requestSession('login', values, signal);
    if (loginSession) return loginSession;
  }

  throw new Error('لم يرجع الخادم رمز تسجيل الدخول. تحقق من استجابة مسار الدخول.');
}

export async function getProfile(signal?: AbortSignal, token?: string): Promise<User> {
  const { data } = await apiClient.get('/auth/me', {
    signal,
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
  });
  const user = data?.user ?? data;
  if (
    typeof user?.name !== 'string' ||
    typeof user.email !== 'string' ||
    typeof user.role !== 'string'
  ) {
    throw new Error('تعذّر التحقق من بيانات الحساب.');
  }
  return { id: user.id, name: user.name, email: user.email, role: user.role };
}

export async function googleLogin(credential: string, signal: AbortSignal): Promise<Session> {
  try {
    const { data } = await apiClient.post<Session>('/auth/google', { credential }, { signal });
    if (!data?.token || !data.user?.role) throw new Error('تعذّر تأكيد حساب Google.');
    return data;
  } catch (error) {
    if (isAxiosError(error) && error.response?.status === 409) {
      throw new Error('هذا البريد مرتبط بحساب موجود. استخدم طريقة الدخول السابقة.');
    }
    throw error;
  }
}
