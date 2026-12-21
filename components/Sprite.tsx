"use client";
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { findAvatar } from '@/lib/avatars';

/**
 * 스프라이트 이미지. 이미지는 항상 보이게 두고, 실패했을 때만 빈 자리로 바꿉니다.
 * (onLoad를 기다려 보여주면, 하이드레이션 전에 로딩이 끝난 이미지는 onLoad가 오지 않아 계속 투명했습니다.)
 */
export function Sprite({ src, className, style }: {
  src: string; fallback?: string; className?: string; style?: CSSProperties;
}) {
  const ref = useRef<HTMLImageElement>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const img = ref.current;
    setFailed(Boolean(img && img.complete && img.naturalWidth === 0));
  }, [src]);
  if (failed) return <span className={className} style={style} aria-hidden />;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img ref={ref} src={src} alt="" aria-hidden draggable={false} decoding="async"
      onError={() => setFailed(true)}
      className={`sprite-img ${className ?? ''}`}
      style={{ objectFit: 'contain', ...style }} />
  );
}

/** 둥근 액자 안에 꽉 차는 얼굴. 아바타 그림의 은색 테두리는 잘라 액자가 겹치지 않게 합니다. */
export function FramedFace({ id, photo, size, level }: { id?: string | null; photo?: string | null; size: number; level?: number }) {
  const px = `${size}cqh`;
  // 레벨 액자: 나무 → 이끼 돌 → 크라마 → 은빛 연꽃 → 황금 나가. 액자 그림의 안쪽 원이 전체의 51.4%입니다.
  if (level) {
    const n = [1, 3, 5, 8, 12].filter((v) => level >= v).length || 1;
    const box = `${(size * 0.97) / 0.514}cqh`;
    return (
      <span className="block relative" style={{ width: px, height: px }}>
        <FramedFace id={id} photo={photo} size={size} />
        <Sprite src={`/sprites/frame/${n}.webp`} className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 max-w-none pointer-events-none" style={{ width: box, height: box }} />
      </span>
    );
  }
  return (
    <span className="block rounded-full overflow-hidden relative" style={{ width: px, height: px, background: '#fbeed3' }}>
      {photo
        // eslint-disable-next-line @next/next/no-img-element
        ? <img src={photo} alt="" className="w-full h-full object-cover" />
        : <span className="absolute left-1/2 top-1/2" style={{ width: `${size * 1.36}cqh`, height: `${size * 1.36}cqh`, transform: 'translate(-50%,-50%)' }}><AvatarImage id={id} className="w-full h-full" /></span>}
    </span>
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
  back: '/sprites/hud-back.webp',
  pencil: '/sprites/small_ui_icons/06.webp',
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
  board: '/sprites/objects/board.webp',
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
