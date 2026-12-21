"use client";
import { useEffect, useRef, useState } from 'react';
import { SPRITE, Sprite } from './Sprite';

/** 점수 카운트업: 값이 오를 때 숫자가 굴러 올라갑니다. */
export function CountUp({ value }: { value: number }) {
  const [shown, setShown] = useState(value);
  const fromRef = useRef(value);
  useEffect(() => {
    const from = fromRef.current;
    if (from === value) { setShown(value); return; }
    const started = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - started) / 450);
      const v = Math.round(from + (value - from) * (1 - (1 - p) * (1 - p)));
      setShown(v);
      if (p < 1) raf = requestAnimationFrame(tick);
      else fromRef.current = value;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return <>{shown}</>;
}

/** 하트 목숨: 줄어든 하트는 흔들리며 깨진 하트로 페이드됩니다. */
export function Hearts({ lives, max = 3 }: { lives: number; max?: number }) {
  const prevRef = useRef(lives);
  const [justLost, setJustLost] = useState<number | null>(null);
  useEffect(() => {
    if (lives < prevRef.current) {
      setJustLost(lives); // 방금 잃은 하트 인덱스
      const id = setTimeout(() => setJustLost(null), 750);
      prevRef.current = lives;
      return () => clearTimeout(id);
    }
    prevRef.current = lives;
  }, [lives]);
  return (
    <span className="flex items-center gap-[0.25cqw]">
      {Array.from({ length: max }, (_, i) => {
        const alive = i < lives;
        const losing = justLost === i;
        return (
          <Sprite key={`${i}-${alive ? 'on' : 'off'}`}
            src={alive ? SPRITE.heart : '/sprites/feedback-heart-empty.webp'}
            className={`w-[3.6cqh] h-[3.6cqh] ${losing ? 'heart-lose' : alive && lives === 1 ? 'heart-beat' : ''}`}
            style={alive || losing ? undefined : { opacity: 0.45 }} />
        );
      })}
    </span>
  );
}

/** 배경 상단 HUD 칸 4개의 실측 좌표(%). open=아이콘 오른쪽 빈 곳의 중심 */
const HUD_SLOTS = {
  1: { left: 8.4, width: 19.2, open: 24.6 },
  2: { left: 29.5, width: 19.6, open: 42 },
  3: { left: 51, width: 23.2, open: 66.2 },
  4: { left: 76.3, width: 15.3, open: 86.8 },
} as const;

/** HUD 칸 하나. cover면 배경 아이콘을 덮고 '이름 값'을 칸 한가운데에, 아니면 아이콘 옆에 값만 보여줍니다. */
export function HudCell({ slot, cover = false, label, children, className = '' }: {
  slot: 1 | 2 | 3 | 4; cover?: boolean; label?: string; children: React.ReactNode; className?: string;
}) {
  const s = HUD_SLOTS[slot];
  return (
    <>
      {cover && <span aria-hidden className="hud-cover" style={{ left: `${s.left}%`, width: `${s.width}%` }} />}
      <span className={`hud-slot text-[3cqh] ${className}`} style={{ left: `${cover ? s.left + s.width / 2 : s.open}%` }}>
        {label && <span className="hud-label">{label}</span>}
        <span>{children}</span>
      </span>
    </>
  );
}
