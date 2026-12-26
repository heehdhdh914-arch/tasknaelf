import { apiClient } from '@/lib/api-client';
import type { AuthMode, Session } from './types';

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

  return { name: values.name || values.email.split('@')[0], email: values.email };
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
  return { token, user: findUser(data, values) };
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
