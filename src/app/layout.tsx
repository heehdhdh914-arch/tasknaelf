import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Saha | ملعبك على موعد',
  description: 'احجز ملعبك بسهولة واختر الفترة المناسبة لك.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ar" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
