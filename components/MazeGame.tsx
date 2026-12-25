"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useMe } from '@/lib/me';
import { useLang } from './LanguageProvider';
import { SPRITE, Sprite } from './Sprite';
import { playSound } from '@/lib/sound';
import { STAGES, catStarts, catStepMs, stepCat, type Cat, type Pos } from '@/lib/maze';
import { ACT, Frames } from './Frames';
import { Confetti } from './Effects';
import { CountUp, Hearts, HudCell } from './HudFx';

export function MazeGame({ initialStage = 0, onFinish }: {
  initialStage?: number;
  /** 탈출한 단계 수, 움직인 시간(초), 마지막으로 한 단계 */
  onFinish: (cleared: number, sec: number, stage: number) => void;
}) {
  const { t } = useLang();
  const [stage, setStage] = useState(initialStage);
  const def = STAGES[stage];
  const map = def.map;
  const W = map[0].length; const H = map.length;
  const START: Pos = { x: 1, y: 1 };
  const GOAL: Pos = { x: W - 2, y: H - 2 };
  const isWall = useCallback((x: number, y: number) =>
    x < 0 || y < 0 || x >= W || y >= H || map[y][x] === '1', [map, W, H]);

  const [mouse, setMouse] = useState<Pos>(START);
  const [cats, setCats] = useState<Cat[]>(() => catStarts(STAGES[initialStage]));
  const [lives, setLives] = useState(3);
  const [time, setTime] = useState(STAGES[initialStage].timeSec);
  const [state, setState] = useState<'ready' | 'playing' | 'clear' | 'over'>('ready');
  const [message, setMessage] = useState('');
  const [cleared, setCleared] = useState(0);
  /** 지금까지 논 시간(초)과 이번 단계를 시작한 때. 단계 사이에 쉬는 시간은 세지 않습니다. */
  const spent = useRef(0); const since = useRef(0);
  const coins = useMe().student?.coins ?? 0;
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

  /** 이번 단계에서 흐른 시간을 더하고 멈춥니다 */
  const stopClock = () => { spent.current += (performance.now() - since.current) / 1000; };

  const finishAll = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    setState('over');
    onFinish(clearedRef.current, spent.current, stage);
  }, [onFinish, stage]);

  const play = (idx: number) => { setupStage(idx); since.current = performance.now(); setState('playing'); };
  const start = (fromStage: number) => {
    clearedRef.current = 0; finishedRef.current = false; spent.current = 0;
    setCleared(0); setLives(3);
    play(fromStage);
  };

  const moveMouse = useCallback((nx: number, ny: number) => {
    if (stateRef.current !== 'playing' || wallRef.current(nx, ny)) return;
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
        return { x: nx, y: ny };
      });
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (state !== 'playing') return;
    if (time <= 0) { stopClock(); finishAll(); return; }
    const id = setTimeout(() => setTime((v) => v - 1), 1000);
    return () => clearTimeout(id);
  }, [state, time, finishAll]);

  // 고양이: 가까우면 쫓고, 지치면 쉽니다(규칙은 lib/maze.ts). 첫 번째 고양이는 단계가 오를수록 빨라집니다.
  useEffect(() => {
    if (state !== 'playing') return;
    const ids = Array.from({ length: def.cats }, (_, i) => setInterval(() => {
      setCats((cs) => cs.map((c, j) => (j === i ? stepCat(def, c, mouseRef.current) : c)));
    }, catStepMs(def, i)));
    return () => ids.forEach(clearInterval);
  }, [state, def]);

  // 잡힘/탈출 판정: 클리어하면 다음 맵으로
  useEffect(() => {
    if (state !== 'playing') return;
    if (mouse.x === GOAL.x && mouse.y === GOAL.y) {
      stopClock();
      clearedRef.current += 1; setCleared(clearedRef.current);
      setMessage(t.mazeEscaped); playSound('correct');
      if (stage + 1 >= STAGES.length) { setState('clear'); setTimeout(finishAll, 1300); return; }
      setState('clear');
      return;
    }
    if (cats.some((c) => c.x === mouse.x && c.y === mouse.y)) {
      const nextLives = lives - 1;
      setLives(nextLives);
      setMessage(t.mazeCaught);
      playSound('wrong');
      if (nextLives <= 0) { stopClock(); finishAll(); }
      else { setMouse({ x: 1, y: 1 }); setCats(catStarts(def)); }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mouse, cats, state]);

  const cells = useMemo(() => map.flatMap((row, y) => [...row].map((c, x) => ({ x, y, wall: c === '1' }))), [map]);
  // 놀이판 높이 57cqh를 채우도록, 칸을 4:3으로 잡습니다
  const gridW = Math.min(72, (57 * 9 * W * 4) / (16 * H * 3));

  const cell = (p: Pos) => ({ left: `${(p.x / W) * 100}%`, top: `${(p.y / H) * 100}%`, width: `${100 / W}%`, height: `${100 / H}%` });
  const over = state === 'clear';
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
      <HudCell slot={3}><CountUp value={cleared * 60} /></HudCell>
      <HudCell slot={4} className={state === 'playing' && time <= 10 ? 'timer-urgent' : ''}>{time}</HudCell>
      <p className="notice-pill absolute left-1/2 top-[15.2%] -translate-x-1/2 -translate-y-1/2 font-black text-[2.3cqh] whitespace-nowrap z-20">
        {t.level} {stage + 1}/{STAGES.length} · {t.mazeHelp}
      </p>
      {state === 'clear' && <Confetti />}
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
          <span key={i} className={`maze-actor ${c.hunter ? 'cat-hunter' : ''}`} style={{ ...cell(c), transition: `left ${catStepMs(def, i) * 0.9}ms linear, top ${catStepMs(def, i) * 0.9}ms linear` }}>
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
        {state === 'ready' ? (
          <>
            <span className="flex items-center gap-[0.3cqw]">
              {STAGES.map((_, i) => (
                <button key={i} onClick={() => start(i)} aria-label={`${t.level} ${i + 1}`}
                  className={`game-btn compact w-[4cqw] h-[7cqh] text-[2.7cqh] ${i === stage ? 'primary' : ''}`}>{i + 1}</button>
              ))}
            </span>
            <button onClick={() => start(stage)} className="game-btn primary w-[13cqw] h-[8.4cqh] text-[3cqh]">{t.start}</button>
          </>
        ) : (
          <>
            <span className="center-box text-cream font-black text-[3cqh] whitespace-nowrap">{message}</span>
            {state === 'clear' && stage + 1 < STAGES.length && (
              <>
                {/* Enter나 스페이스로도 바로 넘어갈 수 있게 미리 골라 둡니다 */}
                <button autoFocus onClick={() => play(stage + 1)} className="game-btn primary w-[19cqw] h-[8.4cqh] text-[3.2cqh]">{t.nextStage} ({stage + 2}/{STAGES.length})</button>
                <button onClick={finishAll} className="game-btn w-[13cqw] h-[8.4cqh] text-[2.8cqh]">{t.stopHere}</button>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
