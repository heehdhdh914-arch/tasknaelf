import type { Metadata } from 'next';
import { SiteShell } from '@/components/landing/site-shell';
import './globals.css';
import './account.css';

export const metadata: Metadata = {
  title: 'Saha | ملعبك على موعد',
  description: 'احجز ملعبك بسهولة واختر الفترة المناسبة لك.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ar" dir="rtl">
      <head>
        <link rel="preconnect" href="https://accounts.google.com" />
      </head>
      <body>
        <SiteShell>{children}</SiteShell>
      </body>
    </html>
  );
}
