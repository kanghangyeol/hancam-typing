"use client";
import { useEffect, useRef } from 'react';
import { img } from '@/lib/img';

type Spot = readonly [number, number];
/** 한 마리가 오가는 꽃들(화면 %). 버튼과 글자를 가리지 않게 가장자리 꽃끼리만 묶습니다. */
type Flock = { spots: readonly Spot[]; size?: number; hue?: number };

const FLOCKS = {
  title: [
    { spots: [[88.4, 81], [81.6, 86.5], [97, 85], [68, 82]] },
    { spots: [[81.6, 86.5], [75, 58], [88.4, 81], [92, 66]], hue: 150, size: 3.8 },
    { spots: [[3.6, 6], [21.5, 7], [19.5, 18], [9, 25]], hue: -50, size: 4 },
  ],
  login: [{ spots: [[15.6, 88], [9.6, 85], [30, 92], [22, 52]] }, { spots: [[13, 5], [6, 15], [30, 30], [20, 20]], hue: 150, size: 4 }],
  signup: [{ spots: [[4.6, 77], [8, 88], [3, 60]] }, { spots: [[95.6, 78], [90, 88], [94, 62]], hue: 150 }],
  home: [{ spots: [[4.5, 76], [17, 87], [8, 66]] }, { spots: [[93.8, 78], [86.2, 90], [91, 64]], hue: 150 }],
  practice: [{ spots: [[92.6, 53.5], [88, 40], [96, 85], [90, 30]] }],
  ranking: [{ spots: [[91.6, 74], [97, 84], [88, 66]] }, { spots: [[88, 84], [95, 60], [91.6, 74]], hue: 150, size: 3.8 }],
  monkey_coconut: [{ spots: [[7, 58.5], [20, 60], [36.5, 61.5], [24, 40]] }],
  archery: [{ spots: [[5, 27], [14, 36], [15, 58], [3, 44]] }],
  soccer: [{ spots: [[7, 27], [21, 34], [33, 26], [14, 40]] }],
  photo_quiz: [{ spots: [[96, 78], [90, 86], [97, 58]] }],
} satisfies Record<string, readonly Flock[]>;

function Butterfly({ spots, size = 4.6, hue = 0, seed }: Flock & { seed: number }) {
  const body = useRef<HTMLSpanElement>(null);
  const wing = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const b = body.current; const w = wing.current;
    if (!b || !w) return;
    const place = (x: number, y: number, tilt: number) => { b.style.transform = `translate(${x}cqw, ${y}cqh) translate(-50%,-50%) rotate(${tilt}deg)`; };
    let at = seed % spots.length; let [x, y] = spots[at];
    place(x, y, 8);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let vx = 0; let vy = 0; let tilt = 0; let flap = seed * 2; let rest = 0.6 + seed * 1.3; let last = 0; let raf = 0; let t = seed * 10;
    const tick = (now: number) => {
      const dt = Math.min(0.05, last ? (now - last) / 1000 : 0); last = now; t += dt;
      if (rest > 0) {
        // 꽃에 앉아 천천히 날개를 접었다 폅니다
        rest -= dt; vx = 0; vy = 0; tilt += (6 - tilt) * dt * 4; flap += dt * 2.6;
        if (rest <= 0) { at = (at + 1 + Math.floor(Math.random() * (spots.length - 1))) % spots.length; vy = -14; }
      } else {
        // 꽃을 향해 가되 이리저리 흔들리고, 날갯짓에 맞춰 위아래로 들썩입니다
        const [gx, gy] = spots[at]; const dx = gx - x; const dy = gy - y; const far = Math.hypot(dx, dy * 0.56);
        const wander = Math.min(1, far / 7);
        const speed = Math.min(9, 2.5 + far * 0.9);
        const tx = (dx / (far || 1)) * speed + (Math.sin(t * 2.3) * 5 + Math.sin(t * 5.1 + 1) * 3) * wander;
        const ty = (dy / (far || 1)) * speed + (Math.cos(t * 2.9) * 9 + Math.sin(t * 6.7) * 6 - 4) * wander;
        vx += (tx - vx) * Math.min(1, dt * 3.4); vy += (ty - vy) * Math.min(1, dt * 3.4);
        x = Math.min(98, Math.max(1.5, x + vx * dt)); y = Math.min(96, Math.max(3, y + vy * dt));
        tilt += (Math.max(-42, Math.min(42, vx * 4.5)) - tilt) * Math.min(1, dt * 4);
        flap += dt * (vy < 0 ? 27 : 19);
        if (far < 0.7) rest = 1.8 + Math.random() * 2.8;
      }
      const open = 0.5 + 0.5 * Math.cos(flap);
      w.style.transform = `scaleX(${0.24 + 0.76 * open})`;
      place(x, y - (rest > 0 ? 0 : open * 0.9), tilt);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [spots, seed]);
  return (
    <span ref={body} data-butterfly className="absolute left-0 top-0 block will-change-transform" style={{ height: `${size}cqh` }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img ref={wing} src={img('/sprites/ambient/fly1.webp')} alt="" draggable={false} className="block h-full w-auto max-w-none" style={hue ? { filter: `hue-rotate(${hue}deg)` } : undefined} />
    </span>
  );
}

/** 꽃과 꽃 사이를 날아다니는 나비들 */
export function Butterflies({ at }: { at: keyof typeof FLOCKS }) {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-10" aria-hidden>
      {(FLOCKS[at] as readonly Flock[]).map((f, i) => <Butterfly key={i} {...f} seed={i} />)}
    </div>
  );
}
