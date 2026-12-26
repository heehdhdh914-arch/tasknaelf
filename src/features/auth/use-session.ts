'use client';

import { useEffect, useState } from 'react';
import { SESSION_TOKEN_KEY, SESSION_USER_KEY } from '@/lib/api-client';
import type { Session, User } from './types';

export function useSession() {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem(SESSION_TOKEN_KEY);
    const savedUser = localStorage.getItem(SESSION_USER_KEY);
    if (token && savedUser) {
      try {
        setUser(JSON.parse(savedUser) as User);
      } catch {
        localStorage.removeItem(SESSION_USER_KEY);
        localStorage.removeItem(SESSION_TOKEN_KEY);
      }
    }
    setReady(true);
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

  return { user, ready, saveSession, signOut };
}
