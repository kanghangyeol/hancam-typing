"use client";
import { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Stage } from '@/components/Stage';
import { useLang } from '@/components/LanguageProvider';
import { LANGS } from '@/lib/i18n';
import { UI_ASSETS } from '@/lib/games';
import { SPRITE, Sprite } from '@/components/Sprite';

const FLAG: Record<string, string> = { km: SPRITE.flagKm, ko: SPRITE.flagKo, en: SPRITE.flagEn };

/**
 * 첫 화면(타이틀): 사용자가 준 시작 장면을 그대로 풀스크린으로 보여줍니다.
 * 뒤에 겹치는 패널·HUD 없이 honeycambo 로고와 '입장하기' 버튼 하나만 둡니다.
 * 언어 선택은 장면의 작은 베이지 칸 3개에 국기 아이콘만 얹습니다.
 */
export default function RootPage() {
  const { lang, setLang, t } = useLang();
  const router = useRouter();

  // 이미 로그인한 학생은 타이틀을 거치지 않고 바로 홈으로 보냅니다.
  useEffect(() => {
    let alive = true;
    fetch('/api/auth/me')
      .then((r) => r.json())
      .then((d: { student?: unknown }) => {
        if (alive && d.student) router.replace('/home');
      })
      .catch(() => {});
    return () => { alive = false; };
  }, [router]);

  const langX = [35.5, 50, 64.5];
  return (
    <Stage bg={UI_ASSETS.start} showTopBar={false}>
      <div className="relative h-full">
        <h1 className="absolute left-1/2 top-[19%] -translate-x-1/2 -translate-y-1/2 center-box">
          <Sprite src={SPRITE.logo} fallback={t.title} className="w-[46cqw] max-h-[30cqh] object-contain" />
        </h1>
        {LANGS.map((l, i) => (
          <button key={l.code} aria-label={l.label} aria-pressed={lang === l.code} onClick={() => setLang(l.code)}
            className="slot-btn"
            style={{ left: `${langX[i]}%`, top: '42.5%', width: '13%', height: '7%', opacity: lang === l.code ? 1 : 0.45 }}>
            <Sprite src={FLAG[l.code]} className="w-[6.4cqh] h-[4.6cqh]" />
          </button>
        ))}
        <Link href="/home" className="game-btn primary absolute left-1/2 top-[62.5%] -translate-x-1/2 -translate-y-1/2 text-[5.5cqh]"
          style={{ width: '38cqw', height: '21cqh' }}>
          {t.enterButton}
        </Link>
      </div>
    </Stage>
  );
}
