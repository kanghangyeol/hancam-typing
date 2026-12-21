"use client";
import { useState } from 'react';
import { AVATARS, AVATAR_CATEGORIES, type AvatarCategory } from '@/lib/avatars';
import { useLang } from './LanguageProvider';
import { SPRITE, Sprite, AvatarImage } from './Sprite';

/** 아바타 40종 카테고리 탭 선택기. unlockedIds가 없으면 무료만 선택 가능(가입 화면). */
export function AvatarPicker({ value, unlockedIds, onPick }: {
  value: string;
  unlockedIds?: string[];
  onPick: (avatarId: string) => void;
}) {
  const { t } = useLang();
  const [category, setCategory] = useState<AvatarCategory>('animal');
  const labels: Record<AvatarCategory, string> = {
    people: t.avatarPeople, animal: t.avatarAnimal, cambodia: t.avatarCambodia, adventure: t.avatarAdventure,
  };
  const isUnlocked = (id: string, price: number) =>
    price === 0 || (unlockedIds ? unlockedIds.includes(id) : false);
  return (
    <div className="panel w-full p-3">
      <div className="flex flex-wrap justify-center gap-2 pb-2">
        {AVATAR_CATEGORIES.map((c) => (
          <button key={c} type="button" aria-pressed={category === c} onClick={() => setCategory(c)}
            className={`game-btn ${category === c ? 'primary' : ''} text-[clamp(12px,1.5vw,17px)]`}>
            {labels[c]}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-5 gap-2 max-h-[16.5cqh] overflow-auto pr-1">
        {AVATARS.filter((a) => a.category === category).map((a) => {
          const unlocked = isUnlocked(a.id, a.price);
          return (
            <button key={a.id} type="button" aria-pressed={value === a.id}
              aria-label={unlocked ? a.id : `${a.id} ${t.locked} ${a.price}`} onClick={() => onPick(a.id)}
              className={`center-box flex-col rounded-xl border-4 py-1 ${value === a.id ? 'border-orange-500 bg-yellow-200' : 'border-transparent bg-white/70'} ${unlocked ? '' : 'opacity-70'}`}>
              {unlocked
                ? <AvatarImage id={a.id} className="w-[clamp(34px,4.4vw,54px)] h-[clamp(34px,4.4vw,54px)] text-[clamp(20px,2.6vw,32px)] leading-none" />
                : <Sprite src={SPRITE.lock} fallback="🔒" className="w-[clamp(30px,4vw,48px)] h-[clamp(30px,4vw,48px)]" />}
              <span className="min-h-[2.2cqh] text-[1.9cqh] leading-tight font-bold flex items-center gap-1">
                {!unlocked && <><Sprite src={SPRITE.coin} fallback="🪙" className="w-4 h-4" />{a.price}</>}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
