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
    <div className="panel w-full flex-1 min-h-0 flex flex-col gap-[1cqh] px-[0.8cqw] py-[0.6cqh]">
      <div className="flex justify-center gap-[0.4cqw]">
        {AVATAR_CATEGORIES.map((c) => (
          <button key={c} type="button" aria-pressed={category === c} onClick={() => setCategory(c)}
            className={`game-btn compact flex-1 min-w-0 h-[5.2cqh] ${category === c ? 'primary' : ''} text-[2.1cqh]`}>
            {labels[c]}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-5 grid-rows-2 gap-[0.5cqw] flex-1 min-h-[24cqh]">
        {AVATARS.filter((a) => a.category === category).map((a) => {
          const unlocked = isUnlocked(a.id, a.price);
          return (
            <button key={a.id} type="button" aria-pressed={value === a.id}
              aria-label={unlocked ? a.id : `${a.id} ${t.locked} ${a.price}`} onClick={() => onPick(a.id)}
              className={`center-box flex-col gap-[0.3cqh] rounded-[1.2cqh] border-[0.5cqh] ${value === a.id ? 'border-orange-500 bg-yellow-200' : 'border-transparent bg-white/70'} ${unlocked ? '' : 'opacity-70'}`}>
              {unlocked
                ? <AvatarImage id={a.id} className="w-[9.4cqh] h-[9.4cqh]" />
                : <Sprite src={SPRITE.lock} fallback="🔒" className="w-[6cqh] h-[6cqh]" />}
              {!unlocked && (
                <span className="text-[2cqh] leading-none font-bold flex items-center gap-[0.3cqw]">
                  <Sprite src={SPRITE.coin} className="w-[2.4cqh] h-[2.4cqh]" />{a.price}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
