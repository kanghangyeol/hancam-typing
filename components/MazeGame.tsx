"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLang } from './LanguageProvider';
import { starsForScore } from '@/lib/policy';
import { SPRITE, Sprite } from './Sprite';
import { STAGES, catStarts, stepCat, type Cat, type Pos } from '@/lib/maze';
import { ACT, Frames } from './Frames';
import { Confetti } from './Effects';
import { CountUp, Hearts, HudCell } from './HudFx';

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
  const isWall = useCallback((x: number, y: number) =>
    x < 0 || y < 0 || x >= W || y >= H || map[y][x] === '1', [map, W, H]);

  const [mouse, setMouse] = useState<Pos>(START);
  const [cats, setCats] = useState<Cat[]>(() => catStarts(STAGES[0]));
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
  }, []);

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

  // 고양이: 가까우면 쫓고, 지치면 쉽니다(규칙은 lib/maze.ts)
  useEffect(() => {
    if (state !== 'playing') return;
    const id = setInterval(() => {
      setCats((cs) => cs.map((c) => stepCat(def, c, mouseRef.current)));
    }, def.catMs);
    return () => clearInterval(id);
  }, [state, def]);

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
  // 놀이판 높이 57cqh를 채우도록, 칸을 4:3으로 잡습니다
  const gridW = Math.min(72, (57 * 9 * W * 4) / (16 * H * 3));

  const cell = (p: Pos) => ({ left: `${(p.x / W) * 100}%`, top: `${(p.y / H) * 100}%`, width: `${100 / W}%`, height: `${100 / H}%` });
  const over = state === 'won' || state === 'clear';
  const face = useRef<Pos>({ x: 1, y: 0 }); const lastAt = useRef(mouse);
  if (mouse !== lastAt.current) {
    const d = { x: mouse.x - lastAt.current.x, y: mouse.y - lastAt.current.y };
    if (Math.abs(d.x) + Math.abs(d.y) === 1) face.current = d;
    lastAt.current = mouse;
  }
  /** 가는 방향에 맞는 걷는 그림. still이 0 이상이면 그 그림으로 멈춥니다. */
  const walker = (set: string[], dx: number, dy: number, still: number) => {
    const srcs = still >= 0 ? [set[still]] : dy < 0 ? [set[2]] : dy > 0 ? [set[3]] : [set[0], set[1]];
    return <Frames key={srcs[0]} srcs={srcs} ms={130} className={`h-[122%] shrink-0 -translate-y-[8%] ${still < 0 && dy !== 0 ? 'maze-step' : ''}`} style={{ scale: still < 0 && dx < 0 ? '-1 1' : '1 1' }} />;
  };

  return (
    <div className="relative h-full">
      <HudCell slot={1} cover><Hearts lives={Math.max(lives, 0)} /></HudCell>
      <HudCell slot={2}>{coins}</HudCell>
      <HudCell slot={3}><CountUp value={score} /></HudCell>
      <HudCell slot={4} className={state === 'playing' && time <= 10 ? 'timer-urgent' : ''}>{time}</HudCell>
      <p className="notice-pill absolute left-1/2 top-[15.2%] -translate-x-1/2 -translate-y-1/2 font-black text-[2.3cqh] whitespace-nowrap z-20">
        {t.level} {stage + 1}/{STAGES.length} · {t.mazeHelp}
      </p>
      {state === 'won' && <Confetti />}
      <div className="maze-field">
      <div style={{ position: 'relative', display: 'grid', gridTemplateColumns: `repeat(${W}, 1fr)`, width: `${gridW}cqw` }}>
        {cells.map(({ x, y, wall }) => {
          const isGoal = GOAL.x === x && GOAL.y === y;
          return (
            <button key={`${x}-${y}`} type="button" tabIndex={-1} aria-label={`${x},${y}`}
              onMouseEnter={() => { if (Math.abs(x - mouse.x) + Math.abs(y - mouse.y) === 1) moveMouse(x, y); }}
              onClick={() => { if (Math.abs(x - mouse.x) + Math.abs(y - mouse.y) === 1) moveMouse(x, y); }}
              className={`aspect-[4/3] center-box ${wall ? 'maze-wall' : 'maze-path'}`}>
              {isGoal && <Sprite src={SPRITE.cheese} className="w-[88%] h-[88%] cheese-idle" />}
            </button>
          );
        })}
        {cats.map((c, i) => (
          <span key={i} className="maze-actor" style={{ ...cell(c), transition: `left ${def.catMs * 0.9}ms linear, top ${def.catMs * 0.9}ms linear` }}>
            {walker(ACT.cat, c.from ? c.x - c.from.x : 0, c.from ? c.y - c.from.y : 0, over ? 5 : c.rest > 0 ? 4 : -1)}
            {c.rest > 0 && !over && <span className="cat-zzz">z z</span>}
          </span>
        ))}
        <span className="maze-actor" style={{ ...cell(mouse), transition: 'left .12s linear, top .12s linear' }}>
          {walker(ACT.mouse, face.current.x, face.current.y, over ? 3 : -1)}
        </span>
      </div>
      </div>
      {/* 아래 돌 칸: 놀이 중에는 안내, 시작 전·끝난 뒤에는 단계 고르기와 시작 버튼 */}
      <div className="absolute left-1/2 top-[89.2%] -translate-x-1/2 -translate-y-1/2 w-[62%] h-[13%] flex items-center justify-center gap-[1.2cqw] z-20">
        {state === 'playing' || state === 'clear' ? (
          <span className="center-box text-cream font-black text-[3cqh] whitespace-nowrap">{message}</span>
        ) : (
          <>
            {state === 'ready' ? (
              <span className="flex items-center gap-[0.4cqw]">
                {STAGES.map((_, i) => (
                  <button key={i} onClick={() => start(i)} aria-label={`${t.level} ${i + 1}`}
                    className={`game-btn compact w-[4.4cqw] h-[7cqh] text-[2.8cqh] ${i === stage ? 'primary' : ''}`}>{i + 1}</button>
                ))}
              </span>
            ) : (
              <span className="center-box text-cream font-black text-[3.2cqh] gap-[0.8cqw] whitespace-nowrap">
                {t.result} {score}
                <span className="flex">
                  {[0, 1, 2].map((i) => (
                    <span key={i} className="star-pop" style={{ animationDelay: `${i * 0.25}s` }}>
                      <Sprite src={i < starsForScore(score) ? SPRITE.star : SPRITE.starEmpty} className="w-[5cqh] h-[5cqh]" />
                    </span>
                  ))}
                </span>
              </span>
            )}
            <button onClick={() => start(state === 'lost' ? stage : 0)} className="game-btn primary w-[17cqw] h-[8.4cqh] text-[3.2cqh]">
              {state === 'ready' ? t.start : t.again}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
