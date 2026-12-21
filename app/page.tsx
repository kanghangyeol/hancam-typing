"use client";
import Link from 'next/link';
import { Stage } from '@/components/Stage';
import { useLang } from '@/components/LanguageProvider';
import { UI_ASSETS } from '@/lib/games';

export default function StartPage() {
  const { t } = useLang();
  return (
    <Stage bg={UI_ASSETS.start}>
      <div className="h-full flex flex-col items-center justify-center gap-[3%] px-[20%] pb-[6%]">
        <h1 className="center-box title-shadow text-white font-black text-[clamp(28px,5vw,64px)]">{t.title}</h1>
        <Link href="/signup" className="game-btn primary w-full text-[clamp(18px,2.6vw,34px)]">{t.firstTime}</Link>
        <Link href="/login" className="game-btn w-full text-[clamp(18px,2.6vw,34px)]">{t.returning}</Link>
        <Link href="/home" className="game-btn text-[clamp(14px,1.8vw,22px)]">{t.guest}</Link>
      </div>
    </Stage>
  );
}
