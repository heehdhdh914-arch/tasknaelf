import { apiClient } from '@/lib/api-client';
import { getProfile } from './api';

export async function editProfile(name: string, avatarUrl: string | null) {
  await apiClient.patch('/auth/me', { name, avatarUrl });
  return getProfile();
}

export function validatePassword(password: string) {
  if (Array.from(password).length < 8 || new TextEncoder().encode(password).length > 72)
    throw new Error('استخدم ٨ أحرف على الأقل وبحد أقصى ٧٢ بايت بترميز UTF-8.');
}

export async function changePassword(currentPassword: string, newPassword: string, repeat: string) {
  validatePassword(newPassword);
  if (newPassword !== repeat) throw new Error('كلمتا المرور غير متطابقتين.');
  await apiClient.post('/auth/change-password', { currentPassword, newPassword });
}

export function logoutAll() {
  return apiClient.post('/auth/logout-all');
}

// UX checks only. The server verifies signature, freshness and account ownership.
export function checkGoogleCredential(credential: string, email: string) {
  let claims;
  try {
    claims = JSON.parse(atob(credential.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
  } catch {
    throw new Error('أعد التحقق من حساب Google.');
  }
  if (typeof claims?.email !== 'string' || claims.email.toLowerCase() !== email.toLowerCase())
    throw new Error('استخدم حساب Google المرتبط بهذا البريد.');
  const age = Date.now() - claims.iat * 1000;
  if (!Number.isFinite(age) || age < -30000 || age >= 300000)
    throw new Error('انتهت مهلة التحقق. أعد تسجيل الدخول عبر Google خلال خمس دقائق من الحذف.');
}

export function deleteAccount(data: { currentPassword: string } | { credential: string }) {
  return apiClient.delete('/auth/me', { data });
}
