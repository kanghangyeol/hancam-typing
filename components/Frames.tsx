"use client";
import { useEffect, useState, type CSSProperties } from 'react';

/**
 * 여러 장의 그림을 차례로 넘겨 움직이게 합니다. 모든 장을 미리 겹쳐 두고
 * 보이는 장만 바꾸므로 깜빡이지 않습니다. once면 마지막 장에서 멈춥니다.
 */
export function Frames({ srcs, ms = 120, once = false, className = '', style }: {
  srcs: readonly string[]; ms?: number | readonly number[]; once?: boolean; className?: string; style?: CSSProperties;
}) {
  const [i, setI] = useState(0);
  const now = i % srcs.length;
  const wait = typeof ms === 'number' ? ms : ms[now] ?? 120;
  useEffect(() => {
    if (srcs.length < 2 || (once && now === srcs.length - 1)) return;
    const id = setTimeout(() => setI(now + 1), wait);
    return () => clearTimeout(id);
  }, [now, wait, once, srcs.length]);
  return (
    <span className={`relative inline-block ${className}`} style={style} aria-hidden>
      {srcs.map((src, n) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={`${n}-${src}`} src={src} alt="" draggable={false}
          className={`max-w-none h-full w-auto ${n ? 'absolute left-0 top-0' : 'block'}`} style={{ visibility: n === now ? 'visible' : 'hidden' }} />
      ))}
    </span>
  );
}

const set = (dir: string, names: string[]) => names.map((n) => `/sprites/${dir}/${n}.webp`);
export const ACT = {
  archer: set('act', ['archer1', 'archer2', 'archer3']),
  coco: set('act', ['coco1', 'coco2', 'coco3', 'coco4']),
  keeper: set('act', ['keeper1', 'keeper2', 'keeper3', 'keeper4']),
  tagger: set('act', ['tagger1', 'tagger2', 'tagger3']),
  cat: set('maze', ['cat1', 'cat2', 'cat3', 'cat4', 'cat5', 'cat6']),
  mouse: set('maze', ['mouse1', 'mouse2', 'mouse3', 'mouse4']),
  load: set('mascot', ['load1', 'load2', 'load3', 'load4']),
};
export const runFrames = (kid: 'a' | 'b' | 'c' | 'd') => set('run', [1, 2, 3, 4].map((n) => `run-${kid}${n}`));
export const mascot = (pose: 'hello' | 'point' | 'clap' | 'good' | 'think' | 'sorry') => `/sprites/mascot/mc-${pose}.webp`;
