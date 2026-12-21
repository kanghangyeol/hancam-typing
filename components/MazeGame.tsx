"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLang } from './LanguageProvider';
import { POLICY, starsForScore } from '@/lib/policy';
import { SPRITE, Sprite } from './Sprite';
import { CountUp, Hearts } from './HudFx';

/** 미로: 1=벽. 쥐는 왼쪽 위, 치즈는 오른쪽 아래. */
const MAP = [
  '111111111111111',
  '100010000100001',
  '101010111010101',
  '101000100010101',
  '101110101110101',
  '100010100000101',
  '111010111110101',
  '100010000010001',
  '101110101011101',
  '100000101000001',
  '111111111111111',
];
const W = MAP[0].length;
const H = MAP.length;
const START = { x: 1, y: 1 };
const GOAL = { x: W - 2, y: H - 2 };
const CAT_START = { x: W - 2, y: 1 };
const isWall = (x: number, y: number) => x < 0 || y < 0 || x >= W || y >= H || MAP[y][x] === '1';

function nextStepToward(from: { x: number; y: number }, to: { x: number; y: number }) {
  // BFS로 고양이가 쥐 쪽으로 한 칸 이동합니다.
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
  const [mouse, setMouse] = useState(START);
  const [cat, setCat] = useState(CAT_START);
  const [lives, setLives] = useState(3);
  const [time, setTime] = useState<number>(POLICY.gameDurationSec);
  const [state, setState] = useState<'ready' | 'playing' | 'won' | 'lost'>('ready');
  const [message, setMessage] = useState('');
  const movesRef = useRef(0);
  const finishedRef = useRef(false);
  const stateRef = useRef(state);
  stateRef.current = state;
  const mouseRef = useRef(mouse);
  mouseRef.current = mouse;
  const [finalScore, setFinalScore] = useState(0);

  const finish = useCallback((won: boolean, remainTime: number, remainLives: number) => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    setState(won ? 'won' : 'lost');
    const score = won ? 500 + remainTime * 10 + remainLives * 100 : movesRef.current * 5;
    setFinalScore(score);
    onFinish(score, won ? 1 : 0, 0);
  }, [onFinish]);

  const start = () => {
    setMouse(START); setCat(CAT_START); setLives(3);
    setTime(POLICY.gameDurationSec); setMessage('');
    movesRef.current = 0; finishedRef.current = false;
    setState('playing');
  };

  const moveMouse = useCallback((nx: number, ny: number) => {
    if (stateRef.current !== 'playing' || isWall(nx, ny)) return;
    movesRef.current += 1;
    setMouse({ x: nx, y: ny });
  }, []);

  // 방향키/WASD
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
        if (stateRef.current !== 'playing' || isWall(nx, ny)) return m;
        movesRef.current += 1;
        return { x: nx, y: ny };
      });
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // 타이머
  useEffect(() => {
    if (state !== 'playing') return;
    if (time <= 0) { finish(false, 0, lives); return; }
    const id = setTimeout(() => setTime((v) => v - 1), 1000);
    return () => clearTimeout(id);
  }, [state, time, lives, finish]);

  // 고양이 추격 (쥐 위치는 ref로 읽어 인터벌이 리셋되지 않게 합니다)
  useEffect(() => {
    if (state !== 'playing') return;
    const id = setInterval(() => {
      setCat((c) => nextStepToward(c, mouseRef.current));
    }, 650);
    return () => clearInterval(id);
  }, [state]);

  // 잡힘/탈출 판정
  useEffect(() => {
    if (state !== 'playing') return;
    if (mouse.x === GOAL.x && mouse.y === GOAL.y) {
      setMessage(t.mazeEscaped);
      finish(true, time, lives);
    } else if (mouse.x === cat.x && mouse.y === cat.y) {
      const nextLives = lives - 1;
      setLives(nextLives);
      setMessage(t.mazeCaught);
      if (nextLives <= 0) finish(false, time, 0);
      else { setMouse(START); setCat(CAT_START); }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mouse, cat, state]);

  const cells = useMemo(() => MAP.flatMap((row, y) => [...row].map((c, x) => ({ x, y, wall: c === '1' }))), []);
  const scorePreview = finalScore;

  return (
    <div className="relative h-full">
      <span className="hud-slot text-[2.9cqh]" style={{ left: '15.5%' }}><Hearts lives={Math.max(lives, 0)} /></span>
      <span className="hud-slot text-[2.9cqh]" style={{ left: '42%' }}><Sprite src={SPRITE.coin} className="w-[3.4cqh] h-[3.4cqh]" />0</span>
      <span className="hud-slot text-[2.9cqh]" style={{ left: '67%' }}><CountUp value={scorePreview} /></span>
      <span className={`hud-slot text-[2.9cqh] ${state === 'playing' && time <= 10 ? 'timer-urgent' : ''}`} style={{ left: '86.5%' }}>{time}</span>
      <p className="absolute left-1/2 top-[13%] -translate-x-1/2 center-box font-black text-white title-shadow text-[2.5cqh] whitespace-nowrap">{t.mazeHelp}</p>
      <div className="absolute p-[0.6cqh]" style={{ display: 'grid', gridTemplateColumns: `repeat(${W}, 1fr)`, left: '50%', top: '50%', transform: 'translate(-50%,-50%)', width: 'min(64cqw, 104cqh)' }}>
        {cells.map(({ x, y, wall }) => {
          const isMouse = mouse.x === x && mouse.y === y;
          const isCat = cat.x === x && cat.y === y;
          const isGoal = GOAL.x === x && GOAL.y === y;
          return (
            <button key={`${x}-${y}`} type="button" tabIndex={-1} aria-label={`${x},${y}`}
              onMouseEnter={() => {
                if (Math.abs(x - mouse.x) + Math.abs(y - mouse.y) === 1) moveMouse(x, y);
              }}
              onClick={() => {
                if (Math.abs(x - mouse.x) + Math.abs(y - mouse.y) === 1) moveMouse(x, y);
              }}
              className={`aspect-square center-box text-[clamp(13px,2vw,24px)] ${wall ? 'bg-[#7a8a5a]' : 'bg-[#f7ead0]/90'}`}>
              {isMouse ? <Sprite src={state === 'won' ? SPRITE.mouseCheer : SPRITE.mouseRun} fallback="🐭" className="w-[92%] h-[92%]" />
                : isCat ? <Sprite src={state === 'won' ? SPRITE.catSurprised : SPRITE.catChase} fallback="🐱" className="w-[92%] h-[92%]" />
                : isGoal ? <Sprite src={SPRITE.cheese} fallback="🧀" className="w-[88%] h-[88%]" />
                : wall ? <Sprite src={SPRITE.palm} fallback="🌿" className="w-[80%] h-[80%] opacity-70" /> : ''}
            </button>
          );
        })}
      </div>
      {message && <div className="notice-pill center-box absolute left-1/2 top-[84%] -translate-x-1/2 font-black text-[2.6cqh] z-20 whitespace-nowrap">{message}</div>}
      {state !== 'playing' && (
        <div className="absolute left-1/2 top-[90.5%] -translate-x-1/2 -translate-y-1/2 flex items-center gap-[1.4cqw] z-20">
          {(state === 'won' || state === 'lost') && (
            <div className="panel center-box px-8 py-2 font-black text-[clamp(18px,2.6vw,30px)]">
              {t.result}: {scorePreview}
              {[0, 1, 2].map((i) => (
                <span key={i} className="star-pop" style={{ animationDelay: `${i * 0.25}s` }}>
                  <Sprite src={i < starsForScore(scorePreview) ? SPRITE.star : SPRITE.starEmpty} className="w-8 h-8 inline-block" />
                </span>
              ))}
            </div>
          )}
          <button onClick={start} className="game-btn primary min-h-[7.6cqh] px-[3cqw] text-[3.2cqh]">
            {state === 'ready' ? t.start : t.again}
          </button>
        </div>
      )}
    </div>
  );
}
