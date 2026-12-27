import axios from 'axios';

export const SESSION_TOKEN_KEY = 'saha_token';
export const SESSION_USER_KEY = 'saha_user';

export const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL?.trim() || '/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 90_000,
});

apiClient.interceptors.request.use((config) => {
  if (
    typeof window !== 'undefined' &&
    !['/auth/login', '/auth/register', '/auth/google'].includes(config.url ?? '')
  ) {
    const token = localStorage.getItem(SESSION_TOKEN_KEY);
    if (token && !config.headers.Authorization) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

const messages = new Map([
  ['An account with this email already exists.', 'يوجد حساب بهذا البريد الإلكتروني بالفعل.'],
  ['Email or password is incorrect.', 'البريد الإلكتروني أو كلمة المرور غير صحيحة.'],
  ['A past or already started slot cannot be booked.', 'لا يمكن حجز فترة بدأت أو انتهت.'],
  ['You already have two upcoming bookings.', 'لديك حجزان قادمان بالفعل.'],
  ['This slot has already been booked.', 'هذه الفترة محجوزة بالفعل.'],
  [
    'Cancellation is allowed until two hours before the slot starts.',
    'يمكن الإلغاء قبل بدء الفترة بساعتين على الأقل.',
  ],
  ['Booking was not found.', 'لم يتم العثور على الحجز.'],
  ['You cannot cancel another user’s booking.', 'لا يمكنك إلغاء حجز مستخدم آخر.'],
]);

export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as { message?: string; error?: string } | undefined;
    const message = data?.message ?? data?.error;
    if (error.response?.status === 403)
      return 'تعذّر التحقق من هويتك أو لا تملك صلاحية هذا الإجراء.';
    if (
      error.response?.status === 409 &&
      error.config?.url === '/auth/me' &&
      error.config.method === 'delete'
    )
      return 'لا يمكن حذف الحساب مع وجود حجز جارٍ أو قادم. ألغِ الحجوزات المتاحة للإلغاء أو انتظر انتهاءها.';
    if (error.response?.status === 409 && error.config?.method === 'delete')
      return 'لم يعد بالإمكان إلغاء هذا الحجز. حدّث القائمة للتحقق من حالته.';
    if (typeof message === 'string' && message.trim()) return messages.get(message) ?? message;
    if (error.response?.status === 401) return 'انتهت جلستك. سجّل الدخول من جديد.';
    if (error.response?.status === 409)
      return error.config?.url === '/bookings'
        ? 'هذه الفترة محجوزة بالفعل. حدّث القائمة واختر فترة أخرى.'
        : 'تعذّر إتمام الطلب بسبب تعارض في البيانات. راجع بياناتك وحاول مجددًا.';
    if (error.code === 'ECONNABORTED') return 'استغرق الاتصال وقتًا طويلًا. حاول مرة أخرى.';
    if (!error.response)
      return 'تعذّر الوصول إلى خادم الحجوزات. قد يكون الخادم غير متاح مؤقتًا أو إعداد الاتصال بحاجة إلى مراجعة.';
  }
  if (error instanceof Error && error.message) return error.message;
  return 'حدث خطأ غير متوقع. حاول مرة أخرى.';
}
