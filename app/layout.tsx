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

/** 첫 화면에 바로 필요한 자산은 미리 받아 로딩 중간 화면을 줄입니다. */
const PRELOAD = [
  '/sprites/logo-honeycambo.webp',
  '/sprites/feedback-loading.webp',
  '/sprites/button-light.webp',
  '/sprites/button-dark.webp',
  '/sprites/panel-big.webp',
  '/ui/start_screen.webp',
  '/ui/main_menu.webp',
  '/sprites/small_ui_icons/11.webp',
  '/sprites/small_ui_icons/12.webp',
  '/sprites/small_ui_icons/13.webp',
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko" className={`${pressStart.variable} ${notoKhmer.variable}`} style={{ background: '#0d2b45' }}>
      <head>
        {PRELOAD.map((href) => (
          <link key={href} rel="preload" as="image" href={href} />
        ))}
      </head>
      <body style={{ background: '#0d2b45' }}>
        <LanguageProvider><AuthWatcher />{children}</LanguageProvider>
      </body>
    </html>
  );
}
