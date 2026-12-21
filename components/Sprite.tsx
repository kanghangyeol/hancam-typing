"use client";
import { useState, type CSSProperties } from 'react';
import { avatarEmoji, findAvatar } from '@/lib/avatars';

/** 스프라이트 이미지. 자산이 아직 레포에 없으면 이모지/텍스트 폴백을 보여줍니다. */
export function Sprite({ src, fallback, className, style }: {
  src: string; fallback: string; className?: string; style?: CSSProperties;
}) {
  const [failed, setFailed] = useState(false);
  if (failed) return <span className={className} style={style} aria-hidden>{fallback}</span>;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="" aria-hidden draggable={false} onError={() => setFailed(true)}
      className={className} style={{ objectFit: 'contain', ...style }} />
  );
}

/** 아바타: 이미지 스프라이트가 있으면 이미지, 없으면 이모지 폴백 */
export function AvatarImage({ id, className }: { id: string | null | undefined; className?: string }) {
  const avatar = id ? findAvatar(id) : undefined;
  if (avatar?.img) {
    return <Sprite src={avatar.img} fallback={avatar.emoji} className={className ?? 'w-10 h-10'} />;
  }
  return <span className={className} aria-hidden>{avatarEmoji(id)}</span>;
}

export const SPRITE = {
  logo: '/sprites/logo-hancam.webp',
  logoHoneycambo: '/sprites/logo-honeycambo.webp',
  heart: '/sprites/hud-heart.webp',
  coin: '/sprites/hud-coin.webp',
  trophy: '/sprites/hud-trophy.webp',
  star: '/sprites/hud-star.webp',
  timer: '/sprites/hud-timer.webp',
  home: '/sprites/hud-home.webp',
  gear: '/sprites/hud-gear.webp',
  lock: '/sprites/hud-lock.webp',
  crown: '/sprites/hud-crown.webp',
  medalGold: '/sprites/hud-medal-gold.webp',
  medalSilver: '/sprites/hud-medal-silver.webp',
  medalBronze: '/sprites/hud-medal-bronze.webp',
  check: '/sprites/feedback-check.webp',
  cross: '/sprites/feedback-cross.webp',
  flame: '/sprites/feedback-flame.webp',
  starEmpty: '/sprites/feedback-star-empty.webp',
  coconut: '/sprites/objects/coconut.webp',
  soccer: '/sprites/objects/soccer.webp',
  volleyball: '/sprites/objects/volleyball.webp',
  arrow: '/sprites/objects/arrow.webp',
  target: '/sprites/objects/target.webp',
  cheese: '/sprites/objects/cheese.webp',
  palm: '/sprites/objects/palm.webp',
  lotus: '/sprites/objects/lotus.webp',
  chestOpen: '/sprites/objects/chest-open.webp',
  flagRed: '/sprites/objects/flag-red.webp',
  flagGreen: '/sprites/objects/flag-green.webp',
  kidStand: '/sprites/kid/stand.webp',
  kidRun: '/sprites/kid/run.webp',
  kidJump: '/sprites/kid/jump.webp',
  kidThrow: '/sprites/kid/throw.webp',
  kidKick: '/sprites/kid/kick.webp',
  kidKeeper: '/sprites/kid/keeper.webp',
  kidVolleyball: '/sprites/kid/volleyball.webp',
  kidArchery: '/sprites/kid/archery.webp',
  mouseRun: '/sprites/characters/mouse-run.webp',
  mouseCheer: '/sprites/characters/mouse-cheer.webp',
  catChase: '/sprites/characters/cat-chase.webp',
  catSurprised: '/sprites/characters/cat-surprised.webp',
  monkeyHang: '/sprites/characters/monkey-hang.webp',
  monkeyFall: '/sprites/characters/monkey-fall.webp',
  dollFront: '/sprites/characters/doll-front.webp',
  dollBack: '/sprites/characters/doll-back.webp',
  monkeyHappy: '/sprites/monkey/happy.webp',
  monkeyLaugh: '/sprites/monkey/laugh.webp',
  monkeySurprised: '/sprites/monkey/surprised.webp',
  monkeyCelebrate: '/sprites/monkey/celebrate.webp',
  monkeyWave: '/sprites/monkey/wave.webp',
  handLeft: '/sprites/hand-left.webp',
  handRight: '/sprites/hand-right.webp',
  keycap: '/sprites/keycap-light.webp',
  keycapDark: '/sprites/keycap-dark.webp',
} as const;
