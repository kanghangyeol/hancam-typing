"use client";
import { Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Stage } from '@/components/Stage';
import { useLang } from '@/components/LanguageProvider';
import { LANGS } from '@/lib/i18n';
import { UI_ASSETS } from '@/lib/games';
import { SPRITE, Sprite } from '@/components/Sprite';

/**
 * 시작 화면: 배경 장면(start_screen)의 슬롯에 그대로 얹습니다.
 * 언어 3칸(베이지), 큰 돌 버튼 2개, 게스트 베이지 칸 위치에 글자·클릭을 맞춥니다.
 */
function AuthInner() {
  const { lang, setLang, t } = useLang();
  const router = useRouter();
  const params = useSearchParams();
  const timedOut = params.get('timeout') === '1';

  const startGuest = async () => {
    await fetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
    localStorage.setItem('hancam-guest', '1');
    router.push('/home');
  };

  const langX = [35.5, 50, 64.5];
  return (
    <Stage bg={UI_ASSETS.start} showTopBar={false}>
      <div className="relative h-full">
        <h1 className="absolute left-1/2 top-[16%] -translate-x-1/2 -translate-y-1/2 center-box">
          <Sprite src={SPRITE.logo} fallback={t.title} className="w-[46cqw] max-h-[24cqh] object-contain" />
        </h1>
        <p className="absolute left-1/2 top-[31%] -translate-x-1/2 -translate-y-1/2 center-box font-black text-white title-shadow text-[3cqh] whitespace-nowrap">
          {t.welcome}
        </p>
        {LANGS.map((l, i) => (
          <button key={l.code} aria-pressed={lang === l.code} onClick={() => setLang(l.code)}
            className={`slot-btn text-[2.5cqh] ${lang === l.code ? 'text-[#8a4b00]' : 'text-[#5a4632]'}`}
            style={{ left: `${langX[i]}%`, top: '42.5%', width: '13%', height: '7%' }}>
            {l.label}
          </button>
        ))}
        <Link href="/signup" className="slot-btn text-[#fff8e1] text-[3.8cqh]"
          style={{ left: '50%', top: '56.5%', width: '38%', height: '11%', textShadow: '0.28cqh 0.28cqh 0 rgba(0,0,0,.45)' }}>
          {t.firstTime}
        </Link>
        <Link href="/login" className="slot-btn text-[#fff8e1] text-[3.8cqh]"
          style={{ left: '50%', top: '69.5%', width: '38%', height: '11%', textShadow: '0.28cqh 0.28cqh 0 rgba(0,0,0,.45)' }}>
          {t.returning}
        </Link>
        <button onClick={startGuest} className="slot-btn text-[#5a4632] text-[2.7cqh]"
          style={{ left: '50%', top: '84.5%', width: '22%', height: '7.5%' }}>
          {t.guest}
        </button>
        <p className="absolute left-1/2 top-[92%] -translate-x-1/2 -translate-y-1/2 center-box font-bold text-white title-shadow text-[2.1cqh] whitespace-nowrap">
          {timedOut ? t.autoLogoutNotice : t.guestNotice}
        </p>
      </div>
    </Stage>
  );
}

export default function AuthPage() {
  return (
    <Suspense>
      <AuthInner />
    </Suspense>
  );
}
