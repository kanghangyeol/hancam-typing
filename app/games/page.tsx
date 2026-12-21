"use client";
import Link from 'next/link';
import { Stage } from '@/components/Stage';
import { useLang } from '@/components/LanguageProvider';
import { GAME_KEYS, GAMES, UI_ASSETS } from '@/lib/games';

export default function GamesPage() {
  const { lang, t } = useLang();
  return (
    <Stage bg={UI_ASSETS.gameSelection}>
      <div className="h-full flex flex-col items-center justify-center gap-[2%] px-[6%]">
        <h2 className="center-box title-shadow text-white font-black text-[clamp(24px,3.6vw,44px)]">{t.chooseGame}</h2>
        <div className="grid grid-cols-4 gap-3 w-full">
          {GAME_KEYS.map((key) => (
            <Link key={key} href={`/games/${key}`} className="panel overflow-hidden block">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={GAMES[key].bg} alt="" className="w-full aspect-video object-cover" />
              <div className="center-box font-bold py-2 text-[clamp(13px,1.6vw,20px)]">{GAMES[key].name[lang]}</div>
            </Link>
          ))}
        </div>
      </div>
    </Stage>
  );
}
