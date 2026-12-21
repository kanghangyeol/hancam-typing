"use client";
import { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Ambient } from '@/components/Effects';
import { Butterflies } from '@/components/Butterflies';
import { Stage } from '@/components/Stage';
import { useLang } from '@/components/LanguageProvider';
import { LANGS } from '@/lib/i18n';
import { UI_ASSETS } from '@/lib/games';
import { call, settleLogout } from '@/lib/net';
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

  // 이미 로그인한 학생이 주소로 들어오면 바로 홈으로 보냅니다.
  // 왼쪽 아래 집 버튼으로 나온 때(?out=1)는 다른 친구가 로그인할 수 있게 여기 머뭅니다.
  useEffect(() => {
    if (new URLSearchParams(window.location.search).has('out')) return;
    let alive = true;
    settleLogout()
      .then((ok) => (ok ? call('/api/auth/me', {}, { tries: 2 }) : null))
      .then((r) => (r?.ok ? r.json() : {}))
      .then((d: { student?: unknown }) => {
        if (alive && d.student) router.replace('/home');
      })
      .catch(() => {});
    return () => { alive = false; };
  }, [router]);

  return (
    <Stage bg={UI_ASSETS.start} showTopBar={false}>
      <Ambient clouds={false} />
      <Butterflies at="title" />
      <div className="relative h-full">
        <h1 className="absolute left-1/2 top-[17.5%] -translate-x-1/2 -translate-y-1/2 center-box">
          <Sprite src={SPRITE.logo} className="w-[42cqw] max-h-[25cqh] object-contain" />
        </h1>
        <div className="absolute left-1/2 top-[40.5%] -translate-x-1/2 -translate-y-1/2 flex gap-[0.8cqw] z-10">
          {LANGS.map((l) => (
            <button key={l.code} aria-label={l.label} aria-pressed={lang === l.code} onClick={() => setLang(l.code)}
              className={`game-btn cream w-[12.4cqw] h-[7.6cqh] gap-[0.5cqw] text-[2.6cqh] ${lang === l.code ? 'on' : ''}`}>
              <Sprite src={FLAG[l.code]} className="w-[4.6cqh] h-[3.4cqh] shrink-0" />{l.label}
            </button>
          ))}
        </div>
        <Link href="/home" className="game-btn primary big absolute left-1/2 top-[53%] -translate-x-1/2 -translate-y-1/2 w-[26cqw] h-[11.4cqh] text-[4.8cqh] z-10">{t.enterButton}</Link>
        <Link href="/login" className="game-btn big absolute left-1/2 top-[66%] -translate-x-1/2 -translate-y-1/2 w-[26cqw] h-[10cqh] text-[4cqh] z-10">{t.loginButton}</Link>
        <Link href="/signup" className="game-btn big absolute left-1/2 top-[78%] -translate-x-1/2 -translate-y-1/2 w-[26cqw] h-[10cqh] text-[4cqh] z-10">{t.signupButton}</Link>
        <Link href="/team" className="game-btn cream on absolute left-1/2 top-[88.4%] -translate-x-1/2 -translate-y-1/2 w-[15cqw] h-[6.8cqh] text-[2.5cqh] z-10" style={{ boxShadow: 'none' }}>{t.teamButton}</Link>
      </div>
    </Stage>
  );
}
