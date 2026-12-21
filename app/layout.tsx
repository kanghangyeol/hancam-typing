import type { Metadata } from 'next';
import './globals.css';
import { LanguageProvider } from '@/components/LanguageProvider';
import { AuthWatcher } from '@/components/AuthWatcher';

export const metadata: Metadata = {
  title: '한캄타자연습 · ហាត់វាយអក្សរ · HanCam Typing',
  description: 'Typing practice game for Cambodian elementary students',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>
        <LanguageProvider><AuthWatcher />{children}</LanguageProvider>
      </body>
    </html>
  );
}
