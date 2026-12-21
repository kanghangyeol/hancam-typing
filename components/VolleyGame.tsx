"use client";
import { useEffect, useRef } from 'react';
import { useLang } from './LanguageProvider';
import { SPRITE, Sprite } from './Sprite';
import { COURT, newVolley, stepVolley, type Input, type Side, type Volley } from '@/lib/volley';

const POSES = ['stand', 'run', 'jump', 'receive', 'spike', 'cheer'] as const;
type Pose = (typeof POSES)[number];
/** 그림마다 몸 크기가 같아 보이도록 맞춘 키(화면 높이 %) */
const TALL: Record<Pose, number> = { stand: 23.2, run: 21.8, jump: 22.3, receive: 21.8, spike: 22.6, cheer: 25.9 };
const X = (x: number) => `${(x / 160) * 100}cqw`;
const Y = (y: number) => `${(y / 90) * 100}cqh`;

function poseOf(s: Volley, side: Side): Pose {
  const p = s[side];
  if (s.phase === 'point' && s.winner === side) return 'cheer';
  if (s.t - p.hitAt < 0.32) return p.spike ? 'spike' : 'receive';
  if (p.y < COURT.ground - 1) return 'jump';
  return p.dir !== 0 ? 'run' : 'stand';
}

/** 배구: 방향키로 움직이고 스페이스로 점프하는 1:1 경기. 공 밑에 서면 저절로 받아 넘깁니다. */
export function VolleyGame({ level, playing, onPoint }: { level: number; playing: boolean; onPoint: (won: boolean) => void }) {
  const { t } = useLang();
  const root = useRef<HTMLDivElement>(null);
  const held = useRef({ left: false, right: false, jumpAt: -9 });
  const now = useRef({ level, playing, onPoint });
  now.current = { level, playing, onPoint };

  useEffect(() => {
    const set = (e: KeyboardEvent, on: boolean) => {
      const c = e.code;
      if (c === 'ArrowLeft' || c === 'KeyA') held.current.left = on;
      else if (c === 'ArrowRight' || c === 'KeyD') held.current.right = on;
      else if (c === 'Space' || c === 'ArrowUp' || c === 'KeyW') { if (on && !e.repeat) held.current.jumpAt = performance.now(); }
      else return;
      if (now.current.playing) e.preventDefault();
    };
    const down = (e: KeyboardEvent) => set(e, true);
    const up = (e: KeyboardEvent) => set(e, false);
    const blur = () => { held.current.left = false; held.current.right = false; };
    window.addEventListener('keydown', down); window.addEventListener('keyup', up); window.addEventListener('blur', blur);
    return () => { window.removeEventListener('keydown', down); window.removeEventListener('keyup', up); window.removeEventListener('blur', blur); };
  }, []);

  useEffect(() => {
    const el = root.current; if (!el) return;
    const q = (k: string) => el.querySelector<HTMLElement>(`[data-v="${k}"]`)!;
    const parts = { ball: q('ball'), ballShadow: q('ballShadow'), spot: q('spot'), spark: q('spark') };
    const body = { me: q('me'), foe: q('foe') }; const shade = { me: q('meShadow'), foe: q('foeShadow') };
    const imgs = { me: [...body.me.querySelectorAll<HTMLElement>('[data-pose]')], foe: [...body.foe.querySelectorAll<HTMLElement>('[data-pose]')] };
    const face = { me: 1, foe: -1 };
    let s = newVolley(); let raf = 0; let last = performance.now(); let spin = 0; let was = false;
    const draw = () => {
      for (const side of ['me', 'foe'] as const) {
        const p = s[side]; const pose = poseOf(s, side);
        face[side] = pose === 'run' ? p.dir || face[side] : side === 'me' ? 1 : -1;
        const step = pose === 'run' ? Math.abs(Math.sin(s.t * 13)) : 0;
        const breathe = pose === 'stand' ? 1 + Math.sin(s.t * 4 + (side === 'me' ? 0 : 1)) * 0.012 : 1;
        body[side].style.transform = `translate(${X(p.x)}, ${Y(p.y - step * 1.1)}) scale(${face[side]}, ${breathe}) rotate(${pose === 'run' ? Math.sin(s.t * 13) * 4 : 0}deg)`;
        imgs[side].forEach((i) => { i.style.visibility = i.dataset.pose === pose ? 'visible' : 'hidden'; });
        shade[side].style.transform = `translate(${X(p.x)}, ${Y(COURT.ground)}) scale(${1 - (COURT.ground - p.y) * 0.02})`;
      }
      const b = s.ball;
      spin += b.vx * 0.12;
      parts.ball.style.transform = `translate(${X(b.x)}, ${Y(b.y)}) rotate(${spin}deg)`;
      parts.ballShadow.style.transform = `translate(${X(b.x)}, ${Y(COURT.ground)}) scale(${Math.max(0.3, 0.75 - (COURT.ground - b.y) * 0.007)})`;
      // 내 쪽으로 오는 공이 떨어질 자리를 알려줍니다
      const show = s.phase === 'rally' && b.last === 'foe';
      parts.spot.style.opacity = show ? '1' : '0';
      parts.spot.style.transform = `translate(${X(b.landX)}, ${Y(COURT.ground)}) scale(${1 + Math.sin(s.t * 9) * 0.08})`;
      const hit = Math.max(s.me.hitAt, s.foe.hitAt); const age = s.t - hit;
      if (age === 0) parts.spark.style.transform = `translate(${X(b.x)}, ${Y(b.y)})`;
      parts.spark.style.opacity = age < 0.18 ? String(1 - age / 0.18) : '0';
    };
    const loop = (time: number) => {
      const dt = Math.min(0.05, (time - last) / 1000); last = time;
      if (now.current.playing) {
        if (!was) { s = newVolley(); was = true; }
        const input: Input = { left: held.current.left, right: held.current.right, jump: time - held.current.jumpAt < 130 };
        const n = Math.max(1, Math.ceil(dt / 0.017)); // 느린 컴퓨터에서도 공이 네트를 뚫지 않게 잘게 나눕니다
        for (let i = 0; i < n; i++) { const w = stepVolley(s, input, dt / n, now.current.level); if (w) now.current.onPoint(w === 'me'); }
      } else was = false;
      draw(); raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  const hold = (k: 'left' | 'right') => ({
    onPointerDown: () => { held.current[k] = true; }, onPointerUp: () => { held.current[k] = false; }, onPointerLeave: () => { held.current[k] = false; },
  });
  const kid = (who: Side) => (
    <div data-v={who} style={{ width: 0, height: 0 }}>
      {POSES.map((p) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={p} data-pose={p} src={`/sprites/volley/${who}-${p}.webp`} alt="" draggable={false} className="absolute max-w-none"
          style={{ height: `${TALL[p]}cqh`, width: 'auto', bottom: 0, left: 0, transform: 'translateX(-50%)', visibility: 'hidden' }} />
      ))}
    </div>
  );
  return (
    <>
      <div ref={root} className="volley-layer" aria-hidden>
        <div data-v="spot" className="volley-spot" />
        <div data-v="meShadow" className="volley-shadow" />
        <div data-v="foeShadow" className="volley-shadow" />
        <div data-v="ballShadow" className="volley-shadow" />
        <div style={{ transform: `translate(${X(COURT.net)}, ${Y(COURT.netTop - 1)})` }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/sprites/volley/post.webp" alt="" className="max-w-none" style={{ height: '27.5cqh', width: 'auto', transform: 'translateX(-50%)' }} />
        </div>
        {kid('foe')}
        {kid('me')}
        <div data-v="ball" style={{ width: 0, height: 0 }}>
          <Sprite src={SPRITE.volleyball} className="absolute w-[7.6cqh] h-[7.6cqh] max-w-none -left-[3.8cqh] -top-[3.8cqh]" />
        </div>
        <div data-v="spark" style={{ width: 0, height: 0, opacity: 0 }}>
          <Sprite src={SPRITE.sparkle} className="absolute w-[10cqh] h-[10cqh] max-w-none -left-[5cqh] -top-[5cqh]" />
        </div>
      </div>
      {playing && (
        <div className="absolute left-1/2 top-[89.4%] -translate-x-1/2 -translate-y-1/2 w-[60%] flex items-center justify-between z-20">
          <span className="flex gap-[0.6cqw]">
            <button {...hold('left')} aria-label={t.moveLeft} className="game-btn compact pad-btn w-[6cqw] h-[8.4cqh] text-[4cqh]">←</button>
            <button {...hold('right')} aria-label={t.moveRight} className="game-btn compact pad-btn w-[6cqw] h-[8.4cqh] text-[4cqh]">→</button>
          </span>
          <span className="center-box text-cream font-black text-[2.7cqh] whitespace-nowrap">{t.volleyHelp}</span>
          <button onPointerDown={() => { held.current.jumpAt = performance.now(); }} className="game-btn compact primary pad-btn w-[11cqw] h-[8.4cqh] text-[3cqh]">{t.jump}</button>
        </div>
      )}
    </>
  );
}
