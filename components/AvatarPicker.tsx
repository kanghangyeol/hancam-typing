"use client";
import { AVATARS } from '@/lib/avatars';
import { useLang } from './LanguageProvider';
import { SPRITE, Sprite, AvatarImage } from './Sprite';

/** 가입 화면에서 바로 고르는 캐릭터 12개(전부 무료) */
const STARTERS = ['kid-boy', 'kid-girl', 'student', 'rocket', 'star', 'monkey', 'elephant', 'cat', 'dog', 'lotus', 'palm', 'soccer'];

/** 가입할 때는 고를 수 있는 것만 크게, 내 기록에서는 코인으로 여는 캐릭터까지 모두 보여줍니다. */
export function AvatarPicker({ value, unlockedIds, onPick }: {
  value: string; unlockedIds?: string[]; onPick: (avatarId: string) => void;
}) {
  const { t } = useLang();
  const cell = (on: boolean) => `center-box flex-col rounded-[1.2cqh] border-[0.5cqh] ${on ? 'border-orange-500 bg-yellow-200' : 'border-transparent bg-white/70 hover:bg-white'}`;
  if (!unlockedIds) {
    return (
      <div className="avatar-grid grid grid-cols-4 grid-rows-3 gap-[0.6cqw] flex-1 min-h-0 w-full">
        {STARTERS.map((id) => (
          <button key={id} type="button" aria-pressed={value === id} aria-label={id} onClick={() => onPick(id)} className={cell(value === id)}>
            <AvatarImage id={id} className="w-[10.4cqh] h-[10.4cqh]" />
          </button>
        ))}
      </div>
    );
  }
  const has = (a: (typeof AVATARS)[number]) => a.price === 0 || unlockedIds.includes(a.id);
  const sorted = [...AVATARS].sort((a, b) => Number(has(b)) - Number(has(a)) || a.price - b.price);
  return (
    <div className="panel w-full flex-1 min-h-0 flex flex-col gap-[0.8cqh] px-[0.8cqw] py-[0.6cqh]">
      <p className="center-box font-bold text-[#5a4632] text-[2cqh]">{t.avatarHint}</p>
      <div className="avatar-grid grid grid-cols-8 gap-[0.4cqw] flex-1 min-h-0">
        {sorted.map((a) => (
          <button key={a.id} type="button" aria-pressed={value === a.id}
            aria-label={has(a) ? a.id : `${a.id} ${t.locked} ${a.price}`} onClick={() => onPick(a.id)} className={`${cell(value === a.id)} relative py-[0.3cqh]`}>
            <span className={has(a) ? '' : 'opacity-60'}><AvatarImage id={a.id} className="w-[7.4cqh] h-[7.4cqh]" /></span>
            {!has(a) && (
              <span className="absolute bottom-[0.3cqh] px-[0.4cqw] rounded-full bg-[#fff4cf] border-[0.25cqh] border-[#c98a1b] text-[#5a4632] text-[1.8cqh] leading-none py-[0.3cqh] font-bold flex items-center gap-[0.2cqw]">
                <Sprite src={SPRITE.coin} className="w-[1.9cqh] h-[1.9cqh]" />{a.price}
              </span>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
