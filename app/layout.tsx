import type { Metadata } from 'next';
import 'galmuri/dist/galmuri.css';
import './globals.css';
import { Press_Start_2P, Noto_Sans_Khmer } from 'next/font/google';

const pressStart = Press_Start_2P({ weight: '400', subsets: ['latin'], variable: '--font-press', display: 'swap' });
const notoKhmer = Noto_Sans_Khmer({ weight: ['400', '700', '900'], subsets: ['khmer'], variable: '--font-khmer', display: 'swap' });
import { LanguageProvider } from '@/components/LanguageProvider';
import { AuthWatcher } from '@/components/AuthWatcher';

export const metadata: Metadata = {
  title: '한캄타자연습 · ហាត់វាយអក្សរ · HanCam Typing',
  description: 'Typing practice game for Cambodian elementary students',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko" className={`${pressStart.variable} ${notoKhmer.variable}`}>
      <body>
        <LanguageProvider><AuthWatcher />{children}</LanguageProvider>
      </body>
    </html>
  );
}
