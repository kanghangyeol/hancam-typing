"use client";
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { findAvatar } from '@/lib/avatars';

/**
 * 스프라이트 이미지. 로딩 중에는 자리를 예약한 채 투명하게 두고,
 * 실패해도 이모지나 깨진 아이콘 없이 빈 자리만 남깁니다.
 */
export function Sprite({ src, className, style }: {
  src: string; fallback?: string; className?: string; style?: CSSProperties;
}) {
  const [state, setState] = useState<'loading' | 'ok' | 'failed'>('loading');
  const imgRef = useRef<HTMLImageElement>(null);
  // SSR/캐시로 이미지가 하이드레이션 전에 로드되면 onLoad를 놓쳐 투명하게 남습니다.
  // 마운트와 src 변경 때마다 complete 상태를 직접 확인합니다.
  useEffect(() => {
    const img = imgRef.current;
    if (img?.complete) setState(img.naturalWidth > 0 ? 'ok' : 'failed');
    else setState('loading');
  }, [src]);
  if (state === 'failed') return <span className={className} style={style} aria-hidden />;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img ref={imgRef} src={src} alt="" aria-hidden draggable={false} decoding="async"
      onLoad={() => setState('ok')} onError={() => setState('failed')}
      className={`sprite-img ${className ?? ''}`}
      style={{ objectFit: 'contain', opacity: state === 'ok' ? 1 : 0, ...style }} />
  );
}

/** 아바타: 이미지 스프라이트로 표시하고, 없으면 기본 아바타 이미지를 씁니다. */
export function AvatarImage({ id, className }: { id: string | null | undefined; className?: string }) {
  const avatar = id ? findAvatar(id) : undefined;
  const src = avatar?.img ?? '/sprites/avatars/avatar-01.webp';
  return <Sprite src={src} className={className ?? 'w-10 h-10'} />;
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
  loading: '/sprites/feedback-loading.webp',
  flagKm: '/sprites/small_ui_icons/11.webp',
  flagKo: '/sprites/small_ui_icons/12.webp',
  flagEn: '/sprites/small_ui_icons/13.webp',
  sparkle: '/sprites/game_effects/01.webp',
  confetti: '/sprites/game_effects/04.webp',
  lanterns: '/sprites/decorations/09.webp',
  lotusOrnament: '/sprites/decorations/02.webp',
  photoIcon: '/sprites/objects/photo.webp',
  sign: '/sprites/objects/sign.webp',
  chest: '/sprites/objects/chest.webp',
  finish: '/sprites/objects/finish.webp',
  bird: '/sprites/characters/bird.webp',
  butterfly: '/sprites/characters/butterfly.webp',
  frog: '/sprites/characters/frog.webp',
  turtle: '/sprites/characters/turtle.webp',
  monkeyThinking: '/sprites/monkey/thinking.webp',
  sound: '/sprites/hud-sound.webp',
  mute: '/sprites/hud-mute.webp',
  search: '/sprites/small_ui_icons/01.webp',
  formSearch: '/sprites/form_ui/02.webp',
  formBack: '/sprites/form_ui/12.webp',
  formCheck: '/sprites/form_ui/05.webp',
} as const;
