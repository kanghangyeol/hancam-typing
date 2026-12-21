"use client";
import Link from 'next/link';
import { Stage } from '@/components/Stage';
import { useLang } from '@/components/LanguageProvider';
import { GAME_KEYS, GAMES, UI_ASSETS } from '@/lib/games';

export default function GamesPage() {
  const { lang, t } = useLang();
  return (
    <Stage bg={UI_ASSETS.gameSelection}>
      <div className="h-full flex flex-col items-center justify-start gap-[2.4cqh] px-[5%] pt-[0.5cqh] pb-[2.5cqh]">
        <h2 className="title-pill center-box font-black text-[4.4cqh] leading-tight">{t.chooseGame}</h2>
        <div className="flex flex-wrap justify-center gap-[1.4cqw] w-full">
          {GAME_KEYS.map((key) => (
            <Link key={key} href={`/games/${key}`} className="panel overflow-hidden block w-[23%] shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <span className="block overflow-hidden aspect-[16/8.2]"><img src={GAMES[key].bg} alt="" className="w-full h-[152%] max-w-none object-cover -translate-y-[17%]" /></span>
              <div className="center-box font-black min-h-[6.8cqh] px-2 py-[0.6cqh] text-[2.45cqh] leading-tight">{GAMES[key].name[lang]}</div>
            </Link>
          ))}
        </div>
      </div>
    </Stage>
  );
}
