'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useSiteSession } from '@/components/landing/site-shell';
import { AuthModal } from '@/components/auth/auth-modal';

export default function LoginPage() {
  const { user, saveSession } = useSiteSession();
  const router = useRouter();
  useEffect(() => {
    if (user) router.replace('/booking');
  }, [router, user]);
  return user ? null : <AuthModal onAuthenticated={saveSession} />;
}
