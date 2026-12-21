"use client";
import Link from 'next/link';
import { Stage } from '@/components/Stage';
import { useLang } from '@/components/LanguageProvider';
import { GAMES, UI_ASSETS, type GameKey } from '@/lib/games';

/**
 * 게임 선택: 배경 장면(game_selection)의 카드 7장과 이름 칸에 그대로 얹습니다.
 * 카드 그림은 배경이 이미 갖고 있어, 투명 클릭 영역과 이름 글자만 맞춥니다.
 */
const SLOTS: { key: GameKey; x: number; y: number; w: number; h: number; labelY: number }[] = [
  { key: 'monkey_coconut', x: 14, y: 27, w: 22, h: 30, labelY: 40.5 },
  { key: 'photo_quiz', x: 38, y: 27, w: 22, h: 30, labelY: 40.5 },
  { key: 'archery', x: 62, y: 27, w: 22, h: 30, labelY: 40.5 },
  { key: 'soccer', x: 86, y: 27, w: 22, h: 30, labelY: 40.5 },
  { key: 'volleyball', x: 19, y: 68, w: 28, h: 34, labelY: 83.5 },
  { key: 'maze', x: 50, y: 68, w: 28, h: 34, labelY: 83.5 },
  { key: 'red_light_green_light', x: 81, y: 68, w: 28, h: 34, labelY: 83.5 },
];

export default function GamesPage() {
  const { lang, t } = useLang();
  return (
    <Stage bg={UI_ASSETS.gameSelection}>
      <div className="relative h-full">
        <h2 className="absolute left-1/2 top-[6%] -translate-x-1/2 -translate-y-1/2 center-box font-black text-white title-shadow text-[4.6cqh] whitespace-nowrap">
          {t.chooseGame}
        </h2>
        {SLOTS.map((s) => (
          <Link key={s.key} href={`/games/${s.key}`} aria-label={GAMES[s.key].name[lang]}
            className="slot-btn"
            style={{ left: `${s.x}%`, top: `${s.y}%`, width: `${s.w}%`, height: `${s.h}%` }}>
            <span className="absolute left-1/2 center-box font-black text-[#5a4632] text-[2.7cqh] leading-tight whitespace-nowrap"
              style={{ top: `${((s.labelY - s.y) / s.h) * 100 + 50}%`, transform: 'translate(-50%,-50%)' }}>
              {GAMES[s.key].name[lang]}
            </span>
          </Link>
        ))}
      </div>
    </Stage>
  );
}
