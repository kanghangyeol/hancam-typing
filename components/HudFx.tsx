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
