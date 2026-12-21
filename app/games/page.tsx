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
  { key: 'monkey_coconut', x: 14.5, y: 35, w: 22, h: 36, labelY: 49.8 },
  { key: 'photo_quiz', x: 38, y: 35, w: 22, h: 36, labelY: 49.8 },
  { key: 'archery', x: 61.5, y: 35, w: 22, h: 36, labelY: 49.8 },
  { key: 'soccer', x: 85, y: 35, w: 22, h: 36, labelY: 49.8 },
  { key: 'volleyball', x: 22.5, y: 75, w: 26, h: 36, labelY: 90.2 },
  { key: 'maze', x: 50, y: 75, w: 26, h: 36, labelY: 90.2 },
  { key: 'red_light_green_light', x: 77.5, y: 75, w: 26, h: 36, labelY: 90.2 },
];

/** 카드 속 빈 칸(사진 액자·선택지 칸·표지판)에 사용자 스프라이트를 넣어 빈 패널로 보이지 않게 합니다. */
const CARD_FILL: { src: string; x: number; y: number; size: string }[] = [
  { src: SPRITE.photoIcon, x: 36.5, y: 32, size: 'w-[6cqh] h-[6cqh]' },
  { src: SPRITE.lotus, x: 44.5, y: 26.5, size: 'w-[3.4cqh] h-[3.4cqh]' },
  { src: SPRITE.palm, x: 44.5, y: 32, size: 'w-[3.4cqh] h-[3.4cqh]' },
  { src: SPRITE.coconut, x: 44.5, y: 37.5, size: 'w-[3.4cqh] h-[3.4cqh]' },
  { src: SPRITE.butterfly, x: 44.5, y: 43, size: 'w-[3.4cqh] h-[3.4cqh]' },
  { src: SPRITE.target, x: 57, y: 25.5, size: 'w-[3.6cqh] h-[3.6cqh]' },
  { src: SPRITE.arrow, x: 65, y: 29, size: 'w-[3.6cqh] h-[3.6cqh]' },
  { src: SPRITE.bird, x: 60, y: 34.5, size: 'w-[3.6cqh] h-[3.6cqh]' },
  { src: SPRITE.frog, x: 66, y: 40, size: 'w-[3.6cqh] h-[3.6cqh]' },
];

export default function GamesPage() {
  const { lang, t } = useLang();
  return (
    <Stage bg={UI_ASSETS.gameSelection}>
      <div className="relative h-full">
        <span className="absolute left-1/2 top-[8.5%] -translate-x-1/2 -translate-y-1/2 z-20 pointer-events-none">
          <Sprite src={SPRITE.lanterns} className="w-[16cqw] max-h-[6cqh] opacity-90" />
        </span>
        <h2 className="title-pill absolute left-1/2 top-[8.5%] -translate-x-1/2 -translate-y-1/2 center-box font-black text-[4.2cqh] whitespace-nowrap z-20">
          {t.chooseGame}
        </h2>
        {CARD_FILL.map((f, i) => (
          <span key={i} className="absolute pointer-events-none" style={{ left: `${f.x}%`, top: `${f.y}%`, transform: 'translate(-50%,-50%)' }}>
            <Sprite src={f.src} className={f.size} />
          </span>
        ))}
        {SLOTS.map((s) => (
          <span key={s.key}>
            <Link href={`/games/${s.key}`} aria-label={GAMES[s.key].name[lang]}
              className="slot-btn"
              style={{ left: `${s.x}%`, top: `${s.y}%`, width: `${s.w}%`, height: `${s.h}%` }} />
            <span className="absolute center-box font-black text-[#5a4632] text-[2.9cqh] leading-tight whitespace-nowrap pointer-events-none"
              style={{ left: `${s.x}%`, top: `${s.labelY}%`, transform: 'translate(-50%,-50%)' }}>
              {GAMES[s.key].name[lang]}
            </span>
          </span>
        ))}
        <span className="absolute left-1/2 bottom-[0.4%] -translate-x-1/2 z-20 pointer-events-none">
          <Sprite src={SPRITE.logo} className="w-[11cqw] max-h-[5.5cqh]" />
        </span>
      </div>
    </Stage>
  );
}
