import axios from 'axios';

export const SESSION_TOKEN_KEY = 'saha_token';
export const SESSION_USER_KEY = 'saha_user';

export const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || (process.env.NODE_ENV === 'production' ? '/api' : 'https://tasknael.onrender.com'),
  headers: { 'Content-Type': 'application/json' },
  timeout: 90_000,
});

apiClient.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem(SESSION_TOKEN_KEY);
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as { message?: string; error?: string } | undefined;
    if (data?.message) return data.message;
    if (data?.error) return data.error;
    if (error.response?.status === 401) return 'انتهت جلستك. سجّل الدخول من جديد.';
    if (error.response?.status === 409) return 'هذه الفترة محجوزة بالفعل. حدّث القائمة واختر فترة أخرى.';
    if (error.code === 'ECONNABORTED') return 'استغرق الاتصال وقتًا طويلًا. حاول مرة أخرى.';
    if (!error.response) return 'تعذّر الوصول إلى خادم الحجوزات. قد يكون الخادم غير متاح مؤقتًا أو إعداد الاتصال بحاجة إلى مراجعة.';
  }
  if (error instanceof Error && error.message) return error.message;
  return 'حدث خطأ غير متوقع. حاول مرة أخرى.';
}
