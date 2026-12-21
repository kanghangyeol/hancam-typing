"use client";
import { Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Stage } from '@/components/Stage';
import { useLang } from '@/components/LanguageProvider';
import { UI_ASSETS } from '@/lib/games';
import { SPRITE, Sprite } from '@/components/Sprite';

function StartInner() {
  const { t } = useLang();
  const router = useRouter();
  const params = useSearchParams();
  const timedOut = params.get('timeout') === '1';

  const startGuest = async () => {
    await fetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
    localStorage.setItem('hancam-guest', '1');
    router.push('/home');
  };

  return (
    <Stage bg={UI_ASSETS.start}>
      <div className="h-full flex flex-col items-center justify-start gap-[2.1cqh] px-[27%] pt-[1.5cqh] pb-[3cqh]">
        <h1 className="center-box"><Sprite src={SPRITE.logo} fallback={t.title} className="w-[min(44cqw,560px)] max-h-[21cqh] object-contain title-shadow" /></h1>
        <p className="notice-pill center-box font-black text-[2.6cqh]">{t.welcome}</p>
        {timedOut && <p className="panel center-box px-4 py-2 font-bold">{t.autoLogoutNotice}</p>}
        <Link href="/signup" className="game-btn primary w-full min-h-[8.5cqh] text-[3.4cqh]">{t.firstTime}</Link>
        <Link href="/login" className="game-btn w-full min-h-[8.5cqh] text-[3.4cqh]">{t.returning}</Link>
        <button onClick={startGuest} className="game-btn w-[52%] min-h-[6.4cqh] text-[2.5cqh]">{t.guest}</button>
        <p className="notice-pill center-box font-bold text-[2cqh] leading-snug">{t.guestNotice}</p>
      </div>
    </Stage>
  );
}

export default function StartPage() {
  return (
    <Suspense>
      <StartInner />
    </Suspense>
  );
}
