'use client';

import { useEffect, useRef, useState } from 'react';
import { LoaderCircle, RefreshCw } from 'lucide-react';

type GoogleIdentity = {
  initialize(options: {
    client_id: string;
    callback: (response: { credential: string }) => void;
  }): void;
  renderButton(target: HTMLElement, options: Record<string, string | number>): void;
};

const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID?.trim();
let loading: Promise<GoogleIdentity> | undefined;

function loadIdentity() {
  const identity = () =>
    (window as Window & { google?: { accounts?: { id?: GoogleIdentity } } }).google?.accounts?.id;
  const loaded = identity();
  if (loaded) return Promise.resolve(loaded);
  if (loading) return loading;

  loading = new Promise<GoogleIdentity>((resolve, reject) => {
    const script = document.createElement('script');
    const timeout = window.setTimeout(fail, 12000);
    function fail() {
      window.clearTimeout(timeout);
      script.onload = script.onerror = null;
      script.remove();
      loading = undefined;
      reject(new Error('Google Identity Services unavailable'));
    }
    script.async = true;
    script.src = 'https://accounts.google.com/gsi/client';
    script.onerror = fail;
    script.onload = () => {
      const api = identity();
      if (!api) return fail();
      window.clearTimeout(timeout);
      resolve(api);
    };
    document.head.appendChild(script);
  });
  return loading;
}

export function GoogleButton({
  onCredential,
  busy,
}: {
  onCredential: (token: string) => void;
  busy: boolean;
}) {
  const target = useRef<HTMLDivElement>(null);
  const handler = useRef(onCredential);
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading');
  useEffect(() => {
    handler.current = onCredential;
  }, [onCredential]);

  useEffect(() => {
    const element = target.current;
    if (!element || !clientId) return;
    let active = true;
    loadIdentity()
      .then((identity) => {
        if (!active) return;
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
        setState('ready');
      })
      .catch(() => {
        if (active) setState('failed');
      });
    return () => {
      active = false;
      element.replaceChildren();
    };
  }, [attempt]);

  if (!clientId) return <p role="alert">معرّف عميل Google غير مضبوط في إعدادات الموقع.</p>;
  return (
    <div className="google-button">
      <div className="google-target" inert={busy} ref={target} />
      {state === 'loading' && (
        <span role="status">
          <LoaderCircle size={17} className="spin" /> جارٍ تحميل زر Google…
        </span>
      )}
      {state === 'failed' && (
        <>
          <span role="alert">تعذّر تحميل زر Google. تحقّق من الاتصال أو إعدادات حظر المحتوى.</span>
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              setState('loading');
              setAttempt((value) => value + 1);
            }}
          >
            <RefreshCw size={16} /> إعادة تحميل زر Google
          </button>
        </>
      )}
    </div>
  );
}
