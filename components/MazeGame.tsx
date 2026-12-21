"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLang } from './LanguageProvider';
import { starsForScore } from '@/lib/policy';
import { SPRITE, Sprite } from './Sprite';
import { CountUp, Hearts } from './HudFx';

/** 미로 맵 6단계: 1=벽. 단계가 오를수록 맵이 커지고 고양이가 빨라지며, 5단계부터 고양이가 2마리입니다. */
type StageDef = { map: string[]; catMs: number; cats: number; timeSec: number };
const STAGES: StageDef[] = [
  { catMs: 820, cats: 1, timeSec: 60, map: [
    '1111111111111','1010000000101','1010101110101','1010101000101','1010101011101',
    '1010001000001','1011101111101','1000001000001','1111111111111'] },
  { catMs: 730, cats: 1, timeSec: 60, map: [
    '111111111111111','100000001000101','111111101010101','100000100010001','111010111111101',
    '100010001000101','101111101011101','101000100010001','101010111110111','100010000000001','111111111111111'] },
  { catMs: 650, cats: 1, timeSec: 55, map: [
    '111111111111111','100000100010001','111110101010101','100000101000001','101111101111101',
    '101000001000101','101011111110101','101000100000101','101110101011101','100000101000001','111111111111111'] },
  { catMs: 580, cats: 1, timeSec: 55, map: [
    '11111111111111111','10100000000000001','10111110101110101','10000010101000101','11111011101011101',
    '10001000100010001','10111110111110101','10000010000000101','10101111111111101','10100000000000001','11111111111111111'] },
  { catMs: 560, cats: 2, timeSec: 60, map: [
    '11111111111111111','10000000100010001','11111110101011101','10000010001000101','10111011111110101',
    '10100000100010101','10101011101010101','10101000101010101','10101110101010101','10101000101000101',
    '10101011101111101','10001000000000001','11111111111111111'] },
  { catMs: 490, cats: 2, timeSec: 60, map: [
    '1111111111111111111','1000100000100000001','1110101011101110101','1000101010001000101','1011101110111011101',
    '1010001000001010001','1010111011111010011','1010000010001000001','1011111010101011101','1010001010101010001',
    '1010101110101110101','1000100000100000101','1111111111111111111'] },
];
type Pos = { x: number; y: number };

function nextStepToward(map: string[], from: Pos, to: Pos): Pos {
  const W = map[0].length; const H = map.length;
  const isWall = (x: number, y: number) => x < 0 || y < 0 || x >= W || y >= H || map[y][x] === '1';
  const key = (x: number, y: number) => `${x},${y}`;
  const prev = new Map<string, string>();
  const queue = [from];
  prev.set(key(from.x, from.y), '');
  while (queue.length) {
    const cur = queue.shift()!;
    if (cur.x === to.x && cur.y === to.y) break;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
      const nx = cur.x + dx; const ny = cur.y + dy;
      if (isWall(nx, ny) || prev.has(key(nx, ny))) continue;
      prev.set(key(nx, ny), key(cur.x, cur.y));
      queue.push({ x: nx, y: ny });
    }
  }
  let cur = key(to.x, to.y);
  if (!prev.has(cur)) return from;
  while (prev.get(cur) && prev.get(cur) !== key(from.x, from.y)) cur = prev.get(cur)!;
  const [x, y] = cur.split(',').map(Number);
  return { x, y };
}

export function MazeGame({ onFinish }: {
  onFinish: (score: number, correct: number, maxCombo: number) => void;
}) {
  const { t } = useLang();
  const [stage, setStage] = useState(0);
  const def = STAGES[stage];
  const map = def.map;
  const W = map[0].length; const H = map.length;
  const START: Pos = { x: 1, y: 1 };
  const GOAL: Pos = { x: W - 2, y: H - 2 };
  const catStarts = useCallback((d: StageDef): Pos[] => {
    const w = d.map[0].length; const h = d.map.length;
    const spots: Pos[] = [{ x: w - 2, y: 1 }, { x: 1, y: h - 2 }];
    return spots.slice(0, d.cats);
  }, []);
  const isWall = useCallback((x: number, y: number) =>
    x < 0 || y < 0 || x >= W || y >= H || map[y][x] === '1', [map, W, H]);

  const [mouse, setMouse] = useState<Pos>(START);
  const [cats, setCats] = useState<Pos[]>(() => catStarts(STAGES[0]));
  const [lives, setLives] = useState(3);
  const [time, setTime] = useState(STAGES[0].timeSec);
  const [state, setState] = useState<'ready' | 'playing' | 'clear' | 'won' | 'lost'>('ready');
  const [message, setMessage] = useState('');
  const [score, setScore] = useState(0);
  const [coins, setCoins] = useState(0);
  useEffect(() => { fetch('/api/auth/me').then((r) => r.json()).then((d: { student?: { coins: number } | null }) => setCoins(d.student?.coins ?? 0)).catch(() => {}); }, []);
  const movesRef = useRef(0);
  const clearedRef = useRef(0);
  const finishedRef = useRef(false);
  const stateRef = useRef(state);
  stateRef.current = state;
  const mouseRef = useRef(mouse);
  mouseRef.current = mouse;
  const wallRef = useRef(isWall);
  wallRef.current = isWall;

  const setupStage = useCallback((idx: number) => {
    const d = STAGES[idx];
    setStage(idx);
    setMouse({ x: 1, y: 1 });
    setCats(catStarts(d));
    setTime(d.timeSec);
    setMessage('');
  }, [catStarts]);

  const finishAll = useCallback((won: boolean, total: number) => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    setState(won ? 'won' : 'lost');
    onFinish(total, clearedRef.current, 0);
  }, [onFinish]);

  const start = (fromStage = 0) => {
    movesRef.current = 0; clearedRef.current = 0; finishedRef.current = false;
    setScore(0); setLives(3);
    setupStage(fromStage);
    setState('playing');
  };

  const moveMouse = useCallback((nx: number, ny: number) => {
    if (stateRef.current !== 'playing' || wallRef.current(nx, ny)) return;
    movesRef.current += 1;
    setMouse({ x: nx, y: ny });
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const dirs: Record<string, [number, number]> = {
        ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0],
        KeyW: [0, -1], KeyS: [0, 1], KeyA: [-1, 0], KeyD: [1, 0],
      };
      const dir = dirs[e.code];
      if (!dir) return;
      e.preventDefault();
      setMouse((m) => {
        const nx = m.x + dir[0]; const ny = m.y + dir[1];
        if (stateRef.current !== 'playing' || wallRef.current(nx, ny)) return m;
        movesRef.current += 1;
        return { x: nx, y: ny };
      });
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (state !== 'playing') return;
    if (time <= 0) { finishAll(false, score + movesRef.current * 2); return; }
    const id = setTimeout(() => setTime((v) => v - 1), 1000);
    return () => clearTimeout(id);
  }, [state, time, score, finishAll]);

  // 고양이 추격: 단계별 속도로 BFS 한 칸씩
  useEffect(() => {
    if (state !== 'playing') return;
    const id = setInterval(() => {
      setCats((cs) => cs.map((c) => nextStepToward(map, c, mouseRef.current)));
    }, def.catMs);
    return () => clearInterval(id);
  }, [state, map, def.catMs]);

  // 잡힘/탈출 판정: 클리어하면 다음 맵으로
  useEffect(() => {
    if (state !== 'playing') return;
    if (mouse.x === GOAL.x && mouse.y === GOAL.y) {
      const gained = 300 + stage * 150 + time * 10 + lives * 50;
      const total = score + gained;
      setScore(total);
      clearedRef.current += 1;
      setMessage(t.mazeEscaped);
      if (stage + 1 >= STAGES.length) { finishAll(true, total); return; }
      setState('clear');
      const id = setTimeout(() => { setupStage(stage + 1); setState('playing'); }, 1400);
      return () => clearTimeout(id);
    }
    if (cats.some((c) => c.x === mouse.x && c.y === mouse.y)) {
      const nextLives = lives - 1;
      setLives(nextLives);
      setMessage(t.mazeCaught);
      if (nextLives <= 0) finishAll(false, score + movesRef.current * 2);
      else { setMouse({ x: 1, y: 1 }); setCats(catStarts(def)); }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mouse, cats, state]);

  const cells = useMemo(() => map.flatMap((row, y) => [...row].map((c, x) => ({ x, y, wall: c === '1' }))), [map]);
  const gridW = Math.min(64, (104 * W) / H);

  return (
    <div className="relative h-full">
      <span className="hud-slot text-[2.9cqh]" style={{ left: '15.5%' }}><Hearts lives={Math.max(lives, 0)} /></span>
      <span className="hud-slot text-[2.9cqh]" style={{ left: '42%' }}><Sprite src={SPRITE.coin} className="w-[3.4cqh] h-[3.4cqh]" />{coins}</span>
      <span className="hud-slot text-[2.9cqh]" style={{ left: '67%' }}><CountUp value={score} /></span>
      <span className={`hud-slot text-[2.9cqh] ${state === 'playing' && time <= 10 ? 'timer-urgent' : ''}`} style={{ left: '86.5%' }}>{time}</span>
      <p className="absolute left-1/2 top-[13%] -translate-x-1/2 center-box font-black text-white title-shadow text-[2.5cqh] whitespace-nowrap">
        {t.level} {stage + 1}/{STAGES.length} · {t.mazeHelp}
      </p>
      <div className="absolute p-[0.6cqh]" style={{ display: 'grid', gridTemplateColumns: `repeat(${W}, 1fr)`, left: '50%', top: '51%', transform: 'translate(-50%,-50%)', width: `${gridW}cqw` }}>
        {cells.map(({ x, y, wall }) => {
          const isMouse = mouse.x === x && mouse.y === y;
          const isCat = cats.some((c) => c.x === x && c.y === y);
          const isGoal = GOAL.x === x && GOAL.y === y;
          return (
            <button key={`${x}-${y}`} type="button" tabIndex={-1} aria-label={`${x},${y}`}
              onMouseEnter={() => { if (Math.abs(x - mouse.x) + Math.abs(y - mouse.y) === 1) moveMouse(x, y); }}
              onClick={() => { if (Math.abs(x - mouse.x) + Math.abs(y - mouse.y) === 1) moveMouse(x, y); }}
              className={`aspect-square center-box ${wall ? 'bg-[#7a8a5a]' : 'bg-[#f7ead0]/90'}`}>
              {isMouse ? <Sprite src={state === 'won' || state === 'clear' ? SPRITE.mouseCheer : SPRITE.mouseRun} className="w-[92%] h-[92%]" />
                : isCat ? <Sprite src={state === 'won' || state === 'clear' ? SPRITE.catSurprised : SPRITE.catChase} className="w-[92%] h-[92%]" />
                : isGoal ? <Sprite src={SPRITE.cheese} className="w-[88%] h-[88%]" />
                : wall ? <Sprite src={SPRITE.palm} className="w-[80%] h-[80%] opacity-70" /> : ''}
            </button>
          );
        })}
      </div>
      {message && <div className="notice-pill center-box absolute left-1/2 top-[84%] -translate-x-1/2 font-black text-[2.6cqh] z-20 whitespace-nowrap">{message}</div>}
      {state !== 'playing' && state !== 'clear' && (
        <div className="absolute left-1/2 top-[90.5%] -translate-x-1/2 -translate-y-1/2 flex items-center gap-[1.4cqw] z-20">
          {(state === 'won' || state === 'lost') && (
            <div className="panel center-box px-8 py-2 font-black text-[clamp(18px,2.6vw,30px)]">
              {t.result}: {score}
              {[0, 1, 2].map((i) => (
                <span key={i} className="star-pop" style={{ animationDelay: `${i * 0.25}s` }}>
                  <Sprite src={i < starsForScore(score) ? SPRITE.star : SPRITE.starEmpty} className="w-8 h-8 inline-block" />
                </span>
              ))}
            </div>
          )}
          <span className="flex items-center gap-[0.5cqw]">
            {STAGES.map((_, i) => (
              <button key={i} onClick={() => start(i)} aria-label={`${t.level} ${i + 1}`}
                className={`game-btn compact min-h-[5cqh] text-[2.3cqh] ${i === stage && state === 'ready' ? 'primary' : ''}`}>
                {i + 1}
              </button>
            ))}
          </span>
          <button onClick={() => start(0)} className="game-btn primary min-h-[7.6cqh] px-[3cqw] text-[3.2cqh]">
            {state === 'ready' ? t.start : t.again}
          </button>
        </div>
      )}
    </div>
  );
}
