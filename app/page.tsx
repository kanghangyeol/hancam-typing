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
      <div className="h-full flex flex-col items-center justify-center gap-[3%] px-[20%] pb-[6%]">
        <h1 className="center-box"><Sprite src={SPRITE.logo} fallback={t.title} className="w-[min(56cqw,640px)] max-h-[26cqh] title-shadow" /></h1>
        <p className="center-box text-white font-bold title-shadow">{t.welcome}</p>
        {timedOut && <p className="panel center-box px-4 py-2 font-bold">{t.autoLogoutNotice}</p>}
        <Link href="/signup" className="game-btn primary w-full text-[clamp(18px,2.6vw,34px)]">{t.firstTime}</Link>
        <Link href="/login" className="game-btn w-full text-[clamp(18px,2.6vw,34px)]">{t.returning}</Link>
        <button onClick={startGuest} className="game-btn text-[clamp(14px,1.8vw,22px)]">{t.guest}</button>
        <p className="center-box text-white/90 font-bold title-shadow text-[clamp(12px,1.5vw,17px)]">{t.guestNotice}</p>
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
