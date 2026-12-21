import type { Metadata } from 'next';
import './globals.css';
import { Noto_Sans_Khmer } from 'next/font/google';
import localFont from 'next/font/local';
import { LanguageProvider } from '@/components/LanguageProvider';
import { AuthWatcher } from '@/components/AuthWatcher';
import { img } from '@/lib/img';

const notoKhmer = Noto_Sans_Khmer({ weight: ['400', '700', '900'], subsets: ['khmer'], variable: '--font-khmer', display: 'swap' });
// 묶음 스타일시트에는 안 쓰는 글꼴 여섯 벌이 들어 있어, 쓰는 두 굵기만 가져옵니다
const galmuri = localFont({
  src: [
    { path: '../node_modules/galmuri/dist/Galmuri11.woff2', weight: '400' },
    { path: '../node_modules/galmuri/dist/Galmuri11-Bold.woff2', weight: '700' },
  ],
  variable: '--font-galmuri', display: 'swap', adjustFontFallback: false,
});
export const metadata: Metadata = {
  title: '허니캄보타이핑',
  // 주소가 바뀌어도 Vercel이 알려 주는 실제 주소를 씁니다
  metadataBase: new URL(process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3000'),
  // 설명을 비우면 카카오톡이 안내 문구를 대신 넣어서, 보이지 않는 글자(U+3164)로 채웁니다
  openGraph: { title: '허니캄보 컴퓨터수업💻', description: '\u3164', images: ['/share/og-dot.jpg'] },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko" className={`${galmuri.variable} ${notoKhmer.variable}`} style={{ background: '#0d2b45' }}>
      <head>
        {/* 로딩 화면의 첫 그림만 미리 받습니다. 나머지는 쓰는 화면에서 받습니다 */}
        <link rel="preload" as="image" href={img('/sprites/mascot/load1.webp')} />
      </head>
      <body style={{ background: '#0d2b45' }}>
        <LanguageProvider><AuthWatcher />{children}</LanguageProvider>
      </body>
    </html>
  );
}
