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
 * 장면에 그려진 칸을 그대로 씁니다 — 베이지 알약 3개=언어(국기+이름),
 * 위 돌 막대=입장하기, 아래 돌 막대=로그인, 아래 알약=게스트 안내.
 * 빈 칸이 남지 않게 모든 슬롯을 채우고, 로고는 언어 줄과 겹치지 않게 위에 둡니다.
 * 슬롯 좌표는 장면 이미지(1280×720)를 픽셀로 측정했습니다.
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

  const langX = [35.5, 50, 64.4];
  return (
    <Stage bg={UI_ASSETS.start} showTopBar={false}>
      <div className="relative h-full">
        <h1 className="absolute left-1/2 top-[17.5%] -translate-x-1/2 -translate-y-1/2 center-box">
          <Sprite src={SPRITE.logo} fallback={t.title} className="w-[42cqw] max-h-[25cqh] object-contain" />
        </h1>
        {LANGS.map((l, i) => (
          <button key={l.code} aria-label={l.label} aria-pressed={lang === l.code} onClick={() => setLang(l.code)}
            className="slot-btn gap-[0.5cqw] text-[#5a4632] text-[2.7cqh] whitespace-nowrap"
            style={{ left: `${langX[i]}%`, top: '43.5%', width: '12%', height: '8%', opacity: lang === l.code ? 1 : 0.5 }}>
            <Sprite src={FLAG[l.code]} className="w-[5.2cqh] h-[3.8cqh] shrink-0" />
            {l.label}
          </button>
        ))}
        <Link href="/home" className="game-btn primary absolute left-1/2 -translate-x-1/2 -translate-y-1/2 text-[5.2cqh]"
          style={{ top: '57.9%', width: '38cqw', height: '12.5cqh' }}>
          {t.enterButton}
        </Link>
        <Link href="/login" className="game-btn absolute left-1/2 -translate-x-1/2 -translate-y-1/2 text-[4.4cqh]"
          style={{ top: '73.8%', width: '38cqw', height: '12.5cqh' }}>
          {t.loginButton}
        </Link>
        <span className="absolute center-box font-black text-[#5a4632] text-[2.3cqh] whitespace-nowrap pointer-events-none"
          style={{ left: '50%', top: '89.4%', transform: 'translate(-50%,-50%)', width: '17%' }}>
          {t.guestScoreShort}
        </span>
      </div>
    </Stage>
  );
}
