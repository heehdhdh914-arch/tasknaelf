'use client';

import { useEffect, useState } from 'react';
import { apiClient, SESSION_TOKEN_KEY, SESSION_USER_KEY } from '@/lib/api-client';
import type { Session, User } from './types';

export function useSession() {
  const [user, setUser] = useState<User | null>(null);
  useEffect(() => {
    function restore(event?: StorageEvent) {
      if (event?.key && ![SESSION_USER_KEY, SESSION_TOKEN_KEY].includes(event.key)) return;
      try {
        const token = localStorage.getItem(SESSION_TOKEN_KEY);
        const saved = JSON.parse(localStorage.getItem(SESSION_USER_KEY) || 'null');
        if (token && typeof saved?.name === 'string' && typeof saved.email === 'string') {
          setUser(saved);
          return;
        }
      } catch {
        // A damaged or inaccessible session should still allow sign-in.
      }
      setUser(null);
    }

    restore();
    window.addEventListener('storage', restore);
    const interceptor = apiClient.interceptors.response.use(undefined, (error) => {
      const authorization = error.config?.headers?.Authorization;
      if (
        error.response?.status === 401 &&
        authorization &&
        authorization === `Bearer ${localStorage.getItem(SESSION_TOKEN_KEY)}`
      ) {
        signOut();
      }
      return Promise.reject(error);
    });
    return () => {
      window.removeEventListener('storage', restore);
      apiClient.interceptors.response.eject(interceptor);
    };
  }, []);

  function saveSession(session: Session) {
    localStorage.setItem(SESSION_TOKEN_KEY, session.token);
    localStorage.setItem(SESSION_USER_KEY, JSON.stringify(session.user));
    setUser(session.user);
  }

  function signOut() {
    localStorage.removeItem(SESSION_TOKEN_KEY);
    localStorage.removeItem(SESSION_USER_KEY);
    setUser(null);
  }

  return { user, saveSession, signOut };
}
