"use client";
import Link from 'next/link';
import { Stage } from '@/components/Stage';
import { useLang } from '@/components/LanguageProvider';
import { GAMES, UI_ASSETS, type GameKey } from '@/lib/games';
import { SPRITE, Sprite } from '@/components/Sprite';

/**
 * 게임 선택: 배경 장면(game_selection)의 카드 7장과 베이지 명패 칸에 그대로 얹습니다.
 * 카드·명패 좌표는 장면 이미지를 직접 측정해 맞췄습니다.
 */
const SLOTS: { key: GameKey; x: number; y: number; w: number; h: number; labelY: number }[] = [
  { key: 'monkey_coconut', x: 18, y: 36.6, w: 19.6, h: 35, labelY: 50.5 },
  { key: 'photo_quiz', x: 39.3, y: 36.6, w: 19.6, h: 35, labelY: 50.5 },
  { key: 'archery', x: 60.8, y: 36.6, w: 19.6, h: 35, labelY: 50.5 },
  { key: 'soccer', x: 82.1, y: 36.6, w: 19.6, h: 35, labelY: 50.5 },
  { key: 'volleyball', x: 23, y: 75, w: 25, h: 35, labelY: 88.5 },
  { key: 'maze', x: 50, y: 75, w: 25, h: 35, labelY: 88.5 },
  { key: 'red_light_green_light', x: 77, y: 75, w: 25, h: 35, labelY: 88.5 },
];

/** 사진 게임 카드의 빈 보기 칸에 작은 그림을 넣습니다. */
const CARD_FILL = [
  { src: SPRITE.lotus, y: 28 }, { src: SPRITE.palm, y: 32.7 },
  { src: SPRITE.coconut, y: 37.5 }, { src: SPRITE.butterfly, y: 42.2 },
];

export default function GamesPage() {
  const { lang, t } = useLang();
  return (
    <Stage bg={UI_ASSETS.gameSelection}>
      <div className="relative h-full">
        <h2 className="title-pill absolute left-1/2 top-[8.5%] -translate-x-1/2 -translate-y-1/2 center-box font-black text-[4.2cqh] whitespace-nowrap z-20">
          {t.chooseGame}
        </h2>
        {CARD_FILL.map((f, i) => (
          <span key={i} className="absolute pointer-events-none" style={{ left: '45%', top: `${f.y}%`, transform: 'translate(-50%,-50%)' }}>
            <Sprite src={f.src} className="w-[3.4cqh] h-[3.4cqh]" />
          </span>
        ))}
        {SLOTS.map((s) => (
          <span key={s.key}>
            <Link href={`/games/${s.key}`} aria-label={GAMES[s.key].name[lang]}
              className="slot-btn"
              style={{ left: `${s.x}%`, top: `${s.y}%`, width: `${s.w}%`, height: `${s.h}%` }} />
            <span className="absolute center-box font-black text-[#5a4632] text-[2.7cqh] pointer-events-none"
              style={{ left: `${s.x}%`, top: `${s.labelY}%`, width: `${s.w - 3.6}%`, transform: 'translate(-50%,-50%)' }}>
              <span className="fit">{GAMES[s.key].name[lang]}</span>
            </span>
          </span>
        ))}
      </div>
    </Stage>
  );
}
