"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useMe } from '@/lib/me';
import { useParams } from 'next/navigation';
import { Butterflies } from '@/components/Butterflies';
import { Stage } from '@/components/Stage';
import { useLang } from '@/components/LanguageProvider';
import { MazeGame } from '@/components/MazeGame';
import { GAMES, WORDS, type GameKey, type Word } from '@/lib/games';
import { UI_ASSETS } from '@/lib/games';
import { CountUp, Hearts, HudCell } from '@/components/HudFx';
import Link from 'next/link';
import { POLICY, starsForScore } from '@/lib/policy';
import { GOALS, WRONG_PENALTY, finalScore, secText } from '@/lib/goals';
import { ResultScreen, gameValue } from '@/components/Ranking';
import { SPRITE, Sprite } from '@/components/Sprite';
import { VolleyGame } from '@/components/VolleyGame';
import { StrokeChips, TypedText, useKeyTyper } from '@/components/KeyTyper';
import { Confetti } from '@/components/Effects';
import { ACT, Frames, runFrames } from '@/components/Frames';
import { playSound } from '@/lib/sound';

/** 게임마다 이미 맞힌 단어. 다시 하거나 나갔다 와도, 모든 단어를 한 번씩 맞힐 때까지 또 나오지 않습니다. */
const solved = new Map<string, Set<string>>();
const solvedIn = (game: string) => solved.get(game) ?? solved.set(game, new Set()).get(game)!;
/** 다음에 낼 단어를 몇 개 미리 정해 둡니다. 사진 게임은 그 사진을 먼저 받아 두어 기다리지 않게 합니다. */
const AHEAD = 4;
const queues = new Map<string, Word[]>();
const pick = (game: string, prev?: Word): Word => {
  const known = solvedIn(game);
  const queue = (queues.get(game) ?? []).filter((w) => !known.has(w.key));
  while (queue.length <= AHEAD) {
    const free = (w: Word) => w.key !== prev?.key && !queue.includes(w);
    let pool = WORDS.filter((w) => !known.has(w.key) && free(w));
    if (!pool.length) {
      if (queue.length) break;
      known.clear(); pool = WORDS.filter(free);
    }
    queue.push(pool[Math.floor(Math.random() * pool.length)]);
  }
  const next = queue.shift()!;
  queues.set(game, queue);
  if (game === 'photo_quiz' && typeof window !== 'undefined') queue.forEach((w) => { new Image().src = w.photo; });
  return next;
};

/** 답이 두 개가 되는 보기는 함께 내지 않습니다(오리와 닭도 새입니다). */
const BIRDS = ['bird', 'duck', 'chicken'];
const clash = (a: Word, b: Word) => a.key === b.key || (BIRDS.includes(a.key) && BIRDS.includes(b.key) && (a.key === 'bird' || b.key === 'bird'));

const PROJECTILE: Partial<Record<GameKey, { src: string; emoji: string; straight?: boolean }>> = {
  monkey_coconut: { src: SPRITE.coconut, emoji: '🥥' },
  archery: { src: SPRITE.arrow, emoji: '➹', straight: true },
  soccer: { src: SPRITE.soccer, emoji: '⚽' },
};
/** 게임별 아이들/액션 포즈: 정답 순간 액션 포즈로 교체됩니다. */
const KID_POSE: Partial<Record<GameKey, { idle: string; action: string; fallback: string }>> = {
  monkey_coconut: { idle: SPRITE.kidStand, action: SPRITE.kidThrow, fallback: '🧒' },
  soccer: { idle: SPRITE.kidStand, action: SPRITE.kidKick, fallback: '🧒' },
  archery: { idle: SPRITE.kidArchery, action: SPRITE.kidArchery, fallback: '🏹' },
  red_light_green_light: { idle: SPRITE.kidStand, action: SPRITE.kidRun, fallback: '🧒' },
  photo_quiz: { idle: SPRITE.kidStand, action: SPRITE.kidJump, fallback: '🧒' },
};

/** 정답 반짝이가 터지는 자리(%): 실제로 공이나 코코넛이 닿는 곳 */
const SPARK_AT: Partial<Record<GameKey, [number, number]>> = {
  monkey_coconut: [90, 40], soccer: [59, 50], photo_quiz: [35.8, 48],
};

export default function GamePage() {
  const params = useParams<{ game: string }>();
  const key = (params.game in GAMES ? params.game : 'monkey_coconut') as GameKey;
  const game = GAMES[key];
  const { lang, t } = useLang();
  const { goal, limit } = GOALS[key];
  const [word, setWord] = useState<Word>(() => pick(key));
  const [conceded, setConceded] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [level, setLevel] = useState(1);
  const [time, setTime] = useState<number>(limit);
  const [playing, setPlaying] = useState(false);
  /** 끝난 판의 결과. null이면 아직 하는 중이거나 시작 전 */
  const [ended, setEnded] = useState<{ correct: number; sec: number; caught: boolean } | null>(null);
  const [mazeFrom, setMazeFrom] = useState(0);
  const beganAt = useRef(0);
  const wonRef = useRef(false);
  const [feedback, setFeedback] = useState('');
  const [saveNote, setSaveNote] = useState('');
  const [shot, setShot] = useState(0);
  const [lastOk, setLastOk] = useState<boolean | null>(null);
  const [dollWatching, setDollWatching] = useState(false);
  const [freezeKey, setFreezeKey] = useState('F');
  const [freezeLeft, setFreezeLeft] = useState(3);
  const [holding, setHolding] = useState(false);
  const [frozenOk, setFrozenOk] = useState(false);
  const [lives, setLives] = useState(3);
  const freezeRef = useRef({ key: 'F', ok: false, lives: 3 });
  const [resolving, setResolving] = useState(false);
  const [gain, setGain] = useState<{ n: number } | null>(null);
  const [arrowShot, setArrowShot] = useState<{ x: number; y: number; n: number; ok: boolean } | null>(null);
  const resolveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const savedRef = useRef(false);
  const stateRef = useRef({ correct, maxCombo, level });
  stateRef.current = { correct, maxCombo, level };

  const choices = useMemo(() => {
    const sameCategory = WORDS.filter((w) => !clash(w, word) && w.category === word.category);
    const pool = sameCategory.length >= (key === 'archery' ? 4 : 3) ? sameCategory : WORDS.filter((w) => !clash(w, word));
    const others = [...pool].sort(() => Math.random() - 0.5).slice(0, key === 'archery' ? 4 : 3);
    return [...others, word].sort(() => Math.random() - 0.5);
  }, [word, key]);

  const saveScore = useCallback(async (done: number, sec: number, comboMax: number, reached: number) => {
    if (savedRef.current) return;
    savedRef.current = true;
    if (done <= 0) return;
    const res = await fetch('/api/scores', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ gameKey: key, language: lang, correctCount: done, elapsedSec: sec, maxCombo: comboMax, levelReached: reached }),
    }).catch(() => null);
    if (res?.ok) {
      const data = (await res.json().catch(() => ({}))) as { rewardCoins?: number };
      setSaveNote(`${t.scoreSaved}${data.rewardCoins ? ` · +${data.rewardCoins} ${t.coins}` : ''}`);
    } else if (res?.status === 401) {
      setSaveNote(t.guestScoreShort);
    } else {
      setSaveNote(t.errServer);
    }
  }, [key, lang, t]);

  /** sec가 있으면 목표를 다 채운 것 */
  const finish = useCallback((sec?: number, caught = false) => {
    if (sec === undefined && wonRef.current) return;
    if (resolveTimer.current) clearTimeout(resolveTimer.current);
    setPlaying(false); setResolving(false);
    const s = stateRef.current;
    playSound('done');
    setEnded({ correct: s.correct, sec: sec ?? limit, caught });
    void saveScore(s.correct, sec ?? limit, s.maxCombo, s.level);
  }, [saveScore, limit]);

  // 실제 보유 코인을 HUD에 표시합니다.
  const coins = useMe({ refresh: saveNote }).student?.coins ?? 0;

  useEffect(() => {
    if (!playing || key === 'maze') return;
    const id = setInterval(() => {
      if (wonRef.current) return;
      const left = limit - (performance.now() - beganAt.current) / 1000;
      setTime(Math.max(0, Math.ceil(left)));
      if (left <= 0) finish();
    }, 100);
    return () => clearInterval(id);
  }, [playing, finish, key, limit]);

  // 무궁화꽃: 인형이 뒤돌면 전진(단어 입력), 돌아서면 제시된 키를 3초 안에 눌러 멈춰야 합니다.
  useEffect(() => {
    if (!playing || key !== 'red_light_green_light') return;
    let alive = true;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const later = (fn: () => void, ms: number) => { timers.push(setTimeout(fn, ms)); };
    const KEYS = ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'];
    const cycle = (watching: boolean) => {
      if (!alive) return;
      setDollWatching(watching);
      if (!watching) {
        setHolding(false); setFrozenOk(false);
        later(() => cycle(true), 2600 + Math.random() * 1600);
        return;
      }
      const k = KEYS[Math.floor(Math.random() * KEYS.length)];
      freezeRef.current = { key: k, ok: false, lives: freezeRef.current.lives };
      setFreezeKey(k); setFreezeLeft(3); setHolding(false); setFrozenOk(false);
      const started = Date.now();
      const tick = () => {
        if (!alive || freezeRef.current.ok) return;
        const left = 3 - (Date.now() - started) / 1000;
        setFreezeLeft(Math.max(left, 0));
        if (left <= 0) {
          freezeRef.current.lives -= 1;
          setLives(freezeRef.current.lives);
          setCombo(0); setLastOk(false); playSound('wrong');
          setFeedback(`${t.movedCaught}`);
          if (freezeRef.current.lives <= 0) { finish(undefined, true); return; }
          later(() => cycle(false), 900);
          return;
        }
        later(tick, 100);
      };
      later(tick, 100);
      later(() => { if (alive && freezeRef.current.ok) cycle(false); }, 4200);
    };
    cycle(false);
    const down = (e: KeyboardEvent) => {
      if (!alive || freezeRef.current.ok) return;
      if (e.code === `Key${freezeRef.current.key}`) {
        freezeRef.current.ok = true;
        setHolding(true); setFrozenOk(true); setLastOk(true); playSound('correct');
        setFeedback(`${t.frozen}`);
      }
    };
    const up = (e: KeyboardEvent) => {
      if (e.code === `Key${freezeRef.current.key}`) setHolding(false);
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      alive = false;
      timers.forEach(clearTimeout);
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      setDollWatching(false); setHolding(false);
    };
  }, [playing, key, t, finish]);

  useEffect(() => () => { if (resolveTimer.current) clearTimeout(resolveTimer.current); }, []);

  const start = () => {
    beganAt.current = performance.now(); wonRef.current = false; setEnded(null);
    if (resolveTimer.current) clearTimeout(resolveTimer.current);
    setResolving(false);
    setCombo(0); setMaxCombo(0); setCorrect(0); setLevel(1);
    setTime(limit); setConceded(0); typer.reset(); setWord(pick(key)); setFeedback(''); setSaveNote('');
    setLastOk(null); savedRef.current = false; setLives(3); freezeRef.current.lives = 3; setPlaying(true);
  };

  const hit = (ok: boolean) => {
    if (!playing || resolving) return;
    if (key === 'red_light_green_light' && dollWatching) {
      setCombo(0); setLastOk(false);
      setFeedback(`${t.dollWatching}`);
      return;
    }
    setLastOk(ok);
    playSound(ok ? 'correct' : 'wrong');
    if (ok) {
      const nextCombo = combo + 1;
      const nextCorrect = correct + 1;
      const nextLevel = key === 'volleyball' ? 1 + nextCorrect : 1 + Math.floor(nextCorrect / 4);
      setCombo(nextCombo);
      setMaxCombo((m) => Math.max(m, nextCombo));
      setCorrect(nextCorrect);
      if (nextLevel > level) setFeedback(`${t.levelUp} ${nextLevel}`);
      else if (key === 'monkey_coconut') setFeedback(t.monkeyHappy);
      else if (key === 'soccer') setFeedback(t.goal);
      else if (key === 'volleyball') setFeedback(t.volleyPoint);
      else setFeedback(t.correct);
      setLevel(nextLevel);
      setGain({ n: shot + 1 });
      if (key !== 'volleyball') solvedIn(key).add(word.key);
      // 목표를 다 채운 순간의 시간을 기록하고, 마지막 움직임을 보여준 뒤 결과로 넘어갑니다
      if (nextCorrect >= goal) {
        wonRef.current = true;
        const sec = (performance.now() - beganAt.current) / 1000;
        setShot((n) => n + 1); setResolving(true); setFeedback(t.goalDone);
        resolveTimer.current = setTimeout(() => { setResolving(false); finish(sec); }, key === 'volleyball' ? 1000 : 850);
        return;
      }
      setShot((n) => n + 1);
      // 투사체가 목표에 닿은 뒤에야 다음 단어로 교체합니다.
      setResolving(true);
      resolveTimer.current = setTimeout(() => {
        setWord(pick(key, word));
        setLastOk(null);
        setResolving(false);
        setFeedback('');
      }, 850);
    } else {
      setCombo(0);
      setFeedback(key === 'soccer' ? t.saved : key === 'volleyball' ? t.volleyMiss : game.mode === 'choice' || key === 'archery' ? `${t.wrong} · +${WRONG_PENALTY}${t.seconds}` : t.wrong);
      if (game.mode === 'choice' || key === 'archery') beganAt.current -= WRONG_PENALTY * 1000;
      if (key === 'volleyball') setConceded((n) => n + 1);
      typer.reset();
      setResolving(true);
      resolveTimer.current = setTimeout(() => { setLastOk(null); setResolving(false); setFeedback(''); }, 850);
    }
  };

  // 타자 게임: 누른 자리로 판정하고, 한 단어에서 세 번 틀리면 그 단어를 다시 칩니다.
  const typer = useKeyTyper(word[lang], {
    enabled: playing && !resolving && game.mode === 'type' && key !== 'archery' && !(key === 'red_light_green_light' && dollWatching),
    onDone: () => hit(true),
    onWrong: (n) => { if (n >= 3) hit(false); else playSound('wrong'); },
  });

  if (ended) {
    const cleared = ended.correct >= goal;
    return (
      <ResultScreen board={`game=${key}`} title={game.name[lang]} cleared={cleared}
        value={cleared ? secText(ended.sec, t.seconds) : `${ended.correct}/${goal}`}
        sub={cleared ? t.goalDone : ended.caught ? t.goalCaught : t.goalTimeUp}
        stars={starsForScore(finalScore(key, ended.correct, ended.sec))} note={saveNote} saved={ended.correct === 0 || saveNote.startsWith(t.scoreSaved)}
        onAgain={key === 'maze' ? () => { savedRef.current = false; setSaveNote(''); setEnded(null); } : start}
        next={{ label: t.games, href: '/games' }} valueOf={gameValue(key, t.seconds)} />
    );
  }

  if (key === 'maze') {
    return (
      <Stage bg={game.bg} variant="game">
        <MazeGame initialStage={mazeFrom} onFinish={(cleared, sec, stage) => {
          setMazeFrom(stage); playSound('done');
          setEnded({ correct: cleared, sec, caught: cleared < goal });
          void saveScore(cleared, sec, 0, 1 + cleared);
        }} />
      </Stage>
    );
  }

  const fever = combo >= POLICY.feverCombo;
  const projectile = PROJECTILE[key];
  // 원숭이: 맞힌 만큼 나무 발판을 한 칸씩 내려와, 목표를 다 채우면 땅에 닿습니다.
  const MONKEY_FEET = [30.4, 41.4, 52.4, 63.4, 75];
  const MONKEY_X = [91.4, 90.8, 89.8, 88.6, 83];
  const monkeyStage = Math.min(4, Math.floor((correct * 4) / goal));
  const monkeySrc = resolving ? (lastOk ? SPRITE.monkeyCelebrate : SPRITE.monkeySurprised) : SPRITE.monkeyHappy;
  const kidPose = KID_POSE[key];
  const kidSrc = kidPose ? (resolving && (lastOk || key === 'soccer') ? kidPose.action : kidPose.idle) : null;
  return (
    <Stage bg={game.bg} variant="game">
      <div className={`relative h-full ${fever ? 'fever-stage' : ''}`}>
        {shot > 0 && resolving && lastOk && key === 'monkey_coconut' && projectile && (
          <span key={shot} aria-hidden className="absolute z-20 pointer-events-none coconut-arc"
            style={{ left: '17%', top: '54%', ['--dx' as string]: `${MONKEY_X[monkeyStage] - 17}cqw`, ['--dy' as string]: `${MONKEY_FEET[monkeyStage] - 8 - 54}cqh` } as React.CSSProperties}>
            <Sprite src={projectile.src} className="w-[6.5cqh] h-[6.5cqh]" />
          </span>
        )}
        {/* 상단 HUD. 무궁화꽃 장면만 칸 배치가 달라 좌표를 따로 씁니다 */}
        {key === 'red_light_green_light' ? (
          <>
            <span aria-hidden className="absolute z-[24] bg-[#5c2819]" style={{ left: '7.6%', top: '1.9%', width: '11.6%', height: '6%' }} />
            <span className="hud-slot" style={{ left: '13.4%', top: '5%' }}><Hearts lives={Math.max(lives, 0)} /></span>
            <span className="hud-slot text-[2.5cqh]" style={{ left: '40.2%', top: '5%', width: '25%' }}><span className="fit">{game.name[lang]} · {t.level} {level}</span></span>
            <span className="hud-slot text-[2.5cqh]" style={{ left: '65.2%', top: '5%' }}>{coins}</span>
            <span className="hud-slot text-[2.5cqh]" style={{ left: '78.8%', top: '5%' }}>{correct}/{goal}</span>
            <span className={`hud-slot text-[2.5cqh] ${playing && time <= 10 ? 'timer-urgent' : ''}`} style={{ left: '91.2%', top: '5%' }}>{time}</span>
          </>
        ) : (
          <>
            <HudCell slot={1} cover label={key === 'volleyball' ? t.score : t.goalLabel}>
              <span className="flex items-center gap-[0.3cqw]">{key === 'volleyball' ? `${correct} : ${conceded}` : `${correct}/${goal}`}{fever && <Sprite src={SPRITE.flame} className="flame-flicker w-[4cqh] h-[4cqh]" />}</span>
            </HudCell>
            <HudCell slot={2}><span key={gain?.n ?? 0} className={gain ? 'coin-pop inline-block' : 'inline-block'}>{coins}</span></HudCell>
            <HudCell slot={3}><CountUp value={finalScore(key, Math.min(correct, goal - 1), limit)} /></HudCell>
            <HudCell slot={4} className={playing && time <= 10 ? 'timer-urgent' : ''}>{time}</HudCell>
            <span className="notice-pill absolute left-1/2 top-[15.2%] -translate-x-1/2 -translate-y-1/2 font-black text-[2.5cqh] whitespace-nowrap z-20">
              {game.name[lang]} · {t.level} {level}
            </span>
          </>
        )}
        {gain && playing && (
          <span key={gain.n} className="score-float absolute z-30 font-black text-[4.6cqh] text-[#ffe082] pointer-events-none"
            style={{ left: key === 'archery' ? '12%' : '62%', top: key === 'archery' ? '50%' : '30%', WebkitTextStroke: '0.9cqh #5b3a1a', paintOrder: 'stroke fill' }}>{correct}/{goal}</span>
        )}
        {resolving && lastOk && SPARK_AT[key] && (
          <span key={`spark-${shot}`} className="sparkle-burst absolute z-30 pointer-events-none"
            style={{ left: `${SPARK_AT[key]![0]}%`, top: key === 'monkey_coconut' ? `${MONKEY_FEET[monkeyStage] - 8}%` : `${SPARK_AT[key]![1]}%` }}>
            <Sprite src={SPRITE.sparkle} className="w-[11cqh] h-[11cqh]" />
          </span>
        )}
        {(key === 'monkey_coconut' || key === 'soccer' || key === 'photo_quiz' || key === 'archery') && <Butterflies at={key} />}
        {/* 장면 캐릭터와 겹치지 않게 반응 스프라이트만 얹습니다 */}
        {key === 'monkey_coconut' && (
          <span className="absolute z-10" style={{ left: `${MONKEY_X[monkeyStage]}%`, top: `${MONKEY_FEET[monkeyStage]}%`, transform: 'translate(-50%,-100%)', transition: 'top .7s ease-in-out, left .7s ease-in-out' }}>
            <span className={`block ${resolving ? (lastOk ? 'monkey-happy' : 'monkey-surprised') : 'monkey-idle'}`}>
              <Sprite src={monkeySrc} className="w-[14cqh] h-[14cqh]" />
            </span>
          </span>
        )}
        {key === 'monkey_coconut' && (
          <span className={`absolute ${resolving ? '' : 'monkey-idle'}`} style={{ left: '5%', bottom: '24%' }}>
            <Frames key={`coco-${shot}-${resolving && lastOk}`} srcs={resolving && lastOk ? ACT.coco.slice(1) : ACT.coco.slice(0, 1)} ms={[110, 380]} once className="h-[27cqh]" />
          </span>
        )}
        {key === 'archery' && (
          <span className="absolute" style={{ left: '3.4%', bottom: '22.6%' }}>
            <Sprite src={ACT.archer[!playing ? 0 : resolving ? 2 : 1]} className="h-[31cqh] w-auto max-w-none" />
          </span>
        )}
        {key === 'soccer' && (
          <>
            {/* 골대 그물 흔들림(골인 순간) */}
            {resolving && lastOk && (
              <span key={`net-${shot}`} className="net-shake absolute border-4 border-white/70 rounded-sm pointer-events-none"
                style={{ left: '37.5%', top: '44.5%', width: '25%', height: '16.5%' }} aria-hidden />
            )}
            {/* 골키퍼: 골대 가운데 준비 자세, 슛 방향으로 다이빙 */}
            <span className={`absolute ${resolving ? 'keeper-fly' : 'keeper-idle'}`} style={{ left: '50%', top: '46.5%', marginLeft: '-11.4cqh' }}>
              {/* 골인이면 반대쪽으로 몸을 날린 뒤 아쉬워하고, 막으면 공 쪽으로 몸을 날립니다 */}
              <Frames key={`keep-${shot}-${resolving}-${lastOk}`} once ms={560} className="h-[17cqh]"
                srcs={!resolving ? [ACT.keeper[0]] : lastOk ? [ACT.keeper[1], ACT.keeper[3]] : [ACT.keeper[1]]} />
            </span>
            {/* 키커: 평소 서기, 슛 순간 킥 포즈 */}
            <span className="absolute" style={{ left: '17%', top: '56%' }}>
              <Sprite key={kidSrc ?? ''} src={kidSrc ?? SPRITE.kidStand}
                className={`h-[20cqh] w-auto ${resolving ? 'kid-action' : ''}`} />
            </span>
            {/* 공: 발 앞 대기 → 골대 구석(골인) 또는 골키퍼에게 막힘 */}
            {playing && (
              <span key={`ball-${shot}-${resolving ? 'fly' : 'idle'}`} aria-hidden
                className={`absolute z-20 pointer-events-none ${resolving ? (lastOk ? 'soccer-goal' : 'soccer-saved') : ''}`}
                style={{ left: '24.5%', top: '73%' }}>
                <Sprite src={SPRITE.soccer} className="w-[6cqh] h-[6cqh]" />
              </span>
            )}
            {resolving && lastOk && (
              <span key={`confetti-${shot}`} className="absolute pointer-events-none" style={{ left: '50%', top: '34%', transform: 'translateX(-50%)' }}>
                <Sprite src={SPRITE.confetti} className="w-[13cqh] h-[13cqh]" />
              </span>
            )}
          </>
        )}
        {key === 'volleyball' && <VolleyGame level={level} playing={playing} onPoint={hit} />}
        {key === 'red_light_green_light' && (
          <>
            <span className="notice-pill center-box absolute left-1/2 top-[16%] -translate-x-1/2 -translate-y-1/2 font-black text-[2.8cqh] z-20 whitespace-nowrap">
              <Sprite src={dollWatching ? SPRITE.flagRed : SPRITE.flagGreen} fallback={dollWatching ? '🔴' : '🟢'} className="w-[4cqh] h-[4cqh]" />
              {dollWatching ? t.redLight : t.greenLight}
            </span>
            {playing && dollWatching && (
              <div className="panel center-box flex-col gap-[0.5cqh] px-[2.4cqw] py-[1cqh] absolute left-1/2 top-[38%] -translate-x-1/2 -translate-y-1/2 z-30">
                <span className="font-black text-[2.5cqh]">{frozenOk ? t.frozen : t.freezeKeyHint}</span>
                <span className={`game-btn w-[9cqw] h-[11cqh] text-[6cqh] ${holding ? 'primary' : ''}`}>{freezeKey}</span>
                <span className="font-black text-[2.6cqh]">{frozenOk ? '✓' : `${freezeLeft.toFixed(1)}s`}</span>
              </div>
            )}
            {/* 술래 인형: 돌아설 때 몸을 휙 돌립니다 */}
            <span className="absolute z-20 pointer-events-none" style={{ left: '90.4%', top: '69.6%', transform: 'translate(-50%,-100%)' }}>
              <Sprite key={dollWatching ? 'front' : 'back'} src={dollWatching ? SPRITE.dollFront : SPRITE.dollBack} className="doll-turn h-[41cqh] w-auto max-w-none" />
            </span>
            {/* 달리는 아이들: 술래가 보면 깜짝 놀라 한 발로 멈춥니다 */}
            {([['a', 3], ['b', 18], ['c', 33], ['d', 48]] as const).map(([kid, x], i) => {
              const f = runFrames(kid); const moving = playing && !dollWatching;
              return (
                <span key={kid} className="absolute pointer-events-none" style={{ left: `${x + (correct / goal) * 20}%`, bottom: '28.6%', transition: 'left .7s ease' }}>
                  <Frames key={moving ? 'run' : 'stop'} srcs={moving ? [f[0], f[1], f[2], f[1]] : [playing ? f[3] : f[1]]} ms={125 + i * 9} className="h-[23cqh]" />
                </span>
              );
            })}
          </>
        )}

        {playing && key === 'archery' ? (
          <>
            {/* 제시 단어: 상단 배너 슬롯 */}
            <div className="absolute left-1/2 top-[25%] -translate-x-1/2 -translate-y-1/2 center-box font-black text-[#5a4632] text-[4.6cqh] whitespace-nowrap z-20">
              {word[lang]}
            </div>
            {/* 움직이는 단어 박스: 표지판째로 흔들리고, 레벨이 오르면 빨라집니다 */}
            {choices.map((c, i) => {
              const spots = [{ x: 33, y: 42, flip: false }, { x: 58, y: 47, flip: true }, { x: 81.5, y: 41, flip: true }, { x: 43, y: 66, flip: false }, { x: 75, y: 66.5, flip: false }];
              const spot = spots[i];
              const isTarget = arrowShot && arrowShot.n === shot + 1 && Math.abs(arrowShot.x - spot.x) < 1;
              return (
                <button key={c.key} disabled={resolving} aria-label={c[lang]}
                  onClick={() => { setArrowShot({ x: spot.x, y: spot.y, n: shot + 1, ok: c.key === word.key }); hit(c.key === word.key); }}
                  className={`slot-btn ${i % 2 ? 'box-bob' : 'box-sway'} ${resolving && isTarget && !arrowShot.ok ? 'box-shake' : ''} board-btn text-[#5a4632] text-[3.8cqh] whitespace-nowrap`}
                  style={{ left: `${spot.x}%`, top: `${spot.y}%`, width: '19.4%', height: '19.4%', animationDuration: `${Math.max(1.1, 2.6 - level * 0.35)}s`, animationDelay: `${i * 0.3}s` }}>
                  <Sprite src={SPRITE.board} className={`absolute inset-0 w-full h-full ${spot.flip ? '-scale-x-100' : ''}`} />
                  <span className="relative" style={{ rotate: `${spot.flip ? 5 : -5}deg`, translate: '0 2.1cqh' }}>{c[lang]}</span>
                  {resolving && isTarget && (
                    <Sprite src={arrowShot.ok ? SPRITE.check : SPRITE.cross} className="feedback-pop absolute right-0 top-0 w-[6cqh] h-[6cqh]" />
                  )}
                </button>
              );
            })}
            {/* 화살: 활에서 클릭한 박스까지 날아갑니다 */}
            {arrowShot && resolving && (
              <span key={arrowShot.n} aria-hidden className="arrow-to absolute z-30 pointer-events-none"
                style={{
                  left: '16%', top: '55%',
                  ['--dx' as string]: `${arrowShot.x - 7 - 16}cqw`,
                  ['--dy' as string]: `${arrowShot.y + 2 - 55}cqh`,
                  ['--rot' as string]: `${Math.atan2((arrowShot.y + 2 - 55) * 9, (arrowShot.x - 7 - 16) * 16) * 180 / Math.PI}deg`,
                } as React.CSSProperties}>
                <Sprite src={SPRITE.arrow} className="w-[11cqh] h-[11cqh]" style={{ rotate: '28deg' }} />
              </span>
            )}
          </>
        ) : playing ? (
          game.mode === 'action' ? null : game.mode === 'choice' ? (
            <>
              {/* 사진 퀴즈: 배경 액자 슬롯에 사진, 오른쪽 돌 슬롯 4개에 보기 */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <span className="absolute overflow-hidden" style={{ left: '35.8%', top: '48%', width: '26.4%', height: '35.4%', transform: 'translate(-50%,-50%)' }}>
                <img key={word.key} src={word.photo} alt="" className="w-full h-full object-cover" decoding="async" />
              </span>
              <span className="absolute center-box text-[1.5cqh] text-[#e6ecf6] whitespace-nowrap"
                style={{ left: '50%', top: '94%', transform: 'translate(-50%,-50%)' }}>
                {t.photoCredit}: {word.creditTitle.replace('File:', '')} · {word.license}
              </span>
              {choices.map((c, i) => (
                <button key={c.key} disabled={resolving} onClick={() => hit(c.key === word.key)}
                  className="slot-btn items-center justify-center text-center text-[#fff8e1] text-[3.4cqh]"
                  style={{ left: '69.9%', top: `${29.9 + i * 12.5}%`, width: '28.6%', height: '10%', textShadow: '0.28cqh 0.28cqh 0 rgba(0,0,0,.45)' }}>
                  {c[lang]}
                </button>
              ))}
            </>
          ) : (
            <>
              {/* 단어 표시 */}
              <div key={`${word.key}-${shot}`}
                className={`absolute left-1/2 ${key === 'red_light_green_light' ? 'top-[28.5%]' : 'top-[72.6%]'} -translate-x-1/2 -translate-y-1/2 title-pill center-box font-black text-[5cqh] px-[3cqw] leading-tight whitespace-nowrap ${key === 'red_light_green_light' && dollWatching ? 'invisible' : ''}`}>
                <span className="typing-word"><TypedText text={word[lang]} {...typer} /></span>
              </div>
              {/* 누를 키 순서: 배경 하단 돌 슬롯 안 */}
              <div className="absolute left-1/2 top-[89.4%] -translate-x-1/2 -translate-y-1/2 z-20 chips-lg" aria-label={t.typeWord}>
                <StrokeChips text={word[lang]} {...typer} />
              </div>
            </>
          )
        ) : (
          <button onClick={start} className="game-btn primary absolute left-1/2 top-[89.4%] -translate-x-1/2 -translate-y-1/2 w-[24cqw] h-[10cqh] text-[4cqh] z-20">
            {t.start}
          </button>
        )}
        {!playing && (
          <span className="notice-pill absolute left-1/2 top-[73.6%] -translate-x-1/2 -translate-y-1/2 font-black text-[2.5cqh] whitespace-nowrap z-30">{(key === 'volleyball' ? t.goalVolley : t.goalHint).replace('{n}', String(goal))}</span>
        )}
        {playing && (key === 'archery' || key === 'photo_quiz') && !feedback && (
          <span className="absolute center-box text-cream font-black text-[3cqh] whitespace-nowrap" style={{ left: '50%', top: '88.6%', transform: 'translate(-50%,-50%)' }}>{t.chooseWord}</span>
        )}
        {playing && feedback && (
          <div className="notice-pill absolute left-1/2 -translate-x-1/2 -translate-y-1/2 font-black text-[2.7cqh] z-30 whitespace-nowrap"
            style={{ top: key === 'archery' || key === 'photo_quiz' ? '88.6%' : key === 'red_light_green_light' ? (dollWatching ? '23.2%' : '40%') : '24%' }}>
            {lastOk !== null && <Sprite src={lastOk ? SPRITE.check : SPRITE.cross} fallback={lastOk ? '✅' : '❌'} className="feedback-pop w-[3.6cqh] h-[3.6cqh]" />}
            {feedback}
          </div>
        )}
      </div>
    </Stage>
  );
}
