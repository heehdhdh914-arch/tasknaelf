'use client';

import Script from 'next/script';
import { useEffect, useRef, useState } from 'react';

type GoogleIdentity = {
  initialize(options: {
    client_id: string;
    callback: (response: { credential: string }) => void;
  }): void;
  renderButton(target: HTMLElement, options: Record<string, string | number>): void;
};

const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID?.trim();

export function GoogleButton({
  onCredential,
  busy,
}: {
  onCredential: (token: string) => void;
  busy: boolean;
}) {
  const target = useRef<HTMLDivElement>(null);
  const handler = useRef(onCredential);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    handler.current = onCredential;
  }, [onCredential]);

  useEffect(() => {
    const element = target.current;
    if (!ready || !element || !clientId) return;
    const identity = (window as Window & { google?: { accounts?: { id?: GoogleIdentity } } }).google
      ?.accounts?.id;
    if (!identity) return setFailed(true);
    let active = true;
    try {
      identity.initialize({
        client_id: clientId,
        callback: ({ credential }) => {
          if (active && credential) handler.current(credential);
        },
      });
      identity.renderButton(element, {
        theme: 'outline',
        size: 'large',
        text: 'continue_with',
        locale: 'ar',
        width: Math.min(element.clientWidth, 400),
      });
    } catch {
      setFailed(true);
    }
    return () => {
      active = false;
      element.replaceChildren();
    };
  }, [ready]);

  if (!clientId || failed) return <p role="status">الدخول عبر Google غير متاح حاليًا.</p>;
  return (
    <>
      <Script
        src="https://accounts.google.com/gsi/client"
        onReady={() => setReady(true)}
        onError={() => setFailed(true)}
      />
      <div className="google-button" inert={busy} ref={target} />
    </>
  );
}
