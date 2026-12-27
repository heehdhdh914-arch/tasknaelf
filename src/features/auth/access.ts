import type { User } from './types';

export function canAccessAdmin(user: User | null) {
  return user?.role === 'admin' && user.provider === 'password';
}
