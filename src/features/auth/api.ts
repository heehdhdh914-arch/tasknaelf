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

async function requestSession(
  mode: AuthMode,
  values: AuthValues,
  signal?: AbortSignal,
): Promise<Session | null> {
  const body = mode === 'login' ? { email: values.email, password: values.password } : values;
  const { data } = await apiClient.post<unknown>(`/auth/${mode}`, body, { signal });
  const token = findToken(data);
  if (!token) return null;
  return { token, user: readProfile(asObject(data)?.user) ?? (await getProfile(signal, token)) };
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
  const user = readProfile(data?.user ?? data);
  if (!user) throw new Error('تعذّر التحقق من بيانات الحساب.');
  return user;
}

function readProfile(value: unknown): User | null {
  const user = asObject(value);
  if (
    typeof user?.id !== 'string' ||
    (user.provider !== 'google' && user.provider !== 'password') ||
    typeof user.name !== 'string' ||
    typeof user.email !== 'string' ||
    typeof user.role !== 'string'
  ) {
    return null;
  }
  return {
    id: user.id,
    provider: user.provider,
    avatarUrl: typeof user.avatarUrl === 'string' ? user.avatarUrl : null,
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

export async function googleLogin(credential: string, signal: AbortSignal): Promise<Session> {
  try {
    const { data } = await apiClient.post<{ token: string; user?: unknown }>(
      '/auth/google',
      { credential },
      { signal },
    );
    if (!data?.token) throw new Error('تعذّر تأكيد حساب Google.');
    const user = readProfile(data.user) ?? (await getProfile(signal, data.token));
    if (user.role === 'admin') {
      throw new Error('استخدم البريد الإلكتروني وكلمة المرور للدخول بحساب المسؤول.');
    }
    return { token: data.token, user };
  } catch (error) {
    if (isAxiosError(error) && error.response?.status === 409) {
      throw new Error('هذا البريد مرتبط بحساب موجود. استخدم طريقة الدخول السابقة.');
    }
    throw error;
  }
}
