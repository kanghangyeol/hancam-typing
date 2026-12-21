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
  logo: '/sprites/logo-honeycambo.webp',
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
  kidVolleyballServe: '/sprites/kid/volleyball-serve.webp',
  kidVolleyballSpike: '/sprites/kid/volleyball-spike.webp',
  kidVolleyballReceive: '/sprites/kid/volleyball-receive.webp',
  kidVolleyballCheer: '/sprites/kid/volleyball-cheer.webp',
  keeperReady: '/sprites/kid/keeper-ready.webp',
  keeperDiveLeft: '/sprites/kid/keeper-dive-left.webp',
  keeperDiveRight: '/sprites/kid/keeper-dive-right.webp',
  monkeyClimb1: '/sprites/characters/monkey-climb-1.webp',
  monkeyClimb2: '/sprites/characters/monkey-climb-2.webp',
  monkeyClimb3: '/sprites/characters/monkey-climb-3.webp',
  monkeyClimb4: '/sprites/characters/monkey-climb-4.webp',
  handLeft: '/sprites/hand-left.webp',
  handRight: '/sprites/hand-right.webp',
  handLeftPinky: '/sprites/hands/left-pinky.webp',
  handLeftRing: '/sprites/hands/left-ring.webp',
  handLeftMiddle: '/sprites/hands/left-middle.webp',
  handLeftIndex: '/sprites/hands/left-index.webp',
  handLeftThumb: '/sprites/hands/left-thumb.webp',
  handRightIndex: '/sprites/hands/right-index.webp',
  handRightMiddle: '/sprites/hands/right-middle.webp',
  handRightRing: '/sprites/hands/right-ring.webp',
  handRightPinky: '/sprites/hands/right-pinky.webp',
  handRightThumb: '/sprites/hands/right-thumb.webp',
  keycap: '/sprites/keycap-light.webp',
  keycapDark: '/sprites/keycap-dark.webp',
} as const;
