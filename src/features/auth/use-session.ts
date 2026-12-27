'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { apiClient, getErrorMessage, SESSION_TOKEN_KEY, SESSION_USER_KEY } from '@/lib/api-client';
import { getProfile } from './api';
import type { Session, User } from './types';

export function useSession(notify: (message: string) => void) {
  const pathname = usePathname();
  const [user, setUser] = useState<User | null>(null);
  const [checking, setChecking] = useState(true);
  const [error, setError] = useState('');
  const [denied, setDenied] = useState(false);
  const pending = useRef<AbortController | null>(null);

  const reset = useCallback((next: User | null) => {
    pending.current?.abort();
    setUser(next);
    setChecking(false);
    setDenied(false);
    setError('');
  }, []);

  const signOut = useCallback(() => {
    localStorage.removeItem(SESSION_TOKEN_KEY);
    localStorage.removeItem(SESSION_USER_KEY);
    reset(null);
  }, [reset]);

  const restore = useCallback(async () => {
    reset(null);
    const controller = new AbortController();
    pending.current = controller;
    try {
      const token = localStorage.getItem(SESSION_TOKEN_KEY);
      if (!token) return;
      setChecking(true);
      const profile = await getProfile(controller.signal, token);
      if (!controller.signal.aborted && token === localStorage.getItem(SESSION_TOKEN_KEY))
        setUser(profile);
    } catch (cause) {
      if (!controller.signal.aborted) setError(getErrorMessage(cause));
    } finally {
      if (!controller.signal.aborted) setChecking(false);
    }
  }, [reset]);

  useEffect(() => setDenied(false), [pathname]);

  useEffect(() => {
    function sync(event: StorageEvent) {
      if (!event.key || event.key === SESSION_TOKEN_KEY) void restore();
    }
    window.addEventListener('storage', sync);
    const interceptor = apiClient.interceptors.response.use(undefined, (error) => {
      const authorization = error.config?.headers?.Authorization;
      if (!authorization || authorization === `Bearer ${localStorage.getItem(SESSION_TOKEN_KEY)}`) {
        if (authorization && error.response?.status === 401) {
          signOut();
          notify('انتهت جلستك. سجّل الدخول مجددًا.');
        }
        if (error.response?.status === 403 && error.config?.method === 'get') setDenied(true);
      }
      return Promise.reject(error);
    });
    void restore();
    return () => {
      pending.current?.abort();
      window.removeEventListener('storage', sync);
      apiClient.interceptors.response.eject(interceptor);
    };
  }, [notify, restore, signOut]);

  function saveSession(session: Session) {
    localStorage.setItem(SESSION_TOKEN_KEY, session.token);
    localStorage.removeItem(SESSION_USER_KEY);
    reset(session.user);
  }

  function updateProfile(profile: User) {
    setUser((current) => (current?.id === profile.id ? profile : current));
  }

  return { user, updateProfile, checking, error, denied, restore, saveSession, signOut };
}
