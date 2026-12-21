"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useParams } from 'next/navigation';
import { Stage } from '@/components/Stage';
import { useLang } from '@/components/LanguageProvider';
import { MazeGame } from '@/components/MazeGame';
import { GAMES, WORDS, type GameKey, type Word } from '@/lib/games';
import { UI_ASSETS } from '@/lib/games';
import { CountUp, Hearts } from '@/components/HudFx';
import Link from 'next/link';
import { POLICY, starsForScore } from '@/lib/policy';
import { SPRITE, Sprite } from '@/components/Sprite';
import { playSound } from '@/lib/sound';

const DURATION = POLICY.gameDurationSec;
const pick = (prev?: Word) => {
  let next = WORDS[Math.floor(Math.random() * WORDS.length)];
  while (prev && next.key === prev.key) next = WORDS[Math.floor(Math.random() * WORDS.length)];
  return next;
};

const PROJECTILE: Partial<Record<GameKey, { src: string; emoji: string; straight?: boolean }>> = {
  monkey_coconut: { src: SPRITE.coconut, emoji: '🥥' },
  archery: { src: SPRITE.arrow, emoji: '➹', straight: true },
  soccer: { src: SPRITE.soccer, emoji: '⚽' },
  volleyball: { src: SPRITE.volleyball, emoji: '🏐' },
};
/** 게임별 아이들/액션 포즈: 정답 순간 액션 포즈로 교체됩니다. */
const KID_POSE: Partial<Record<GameKey, { idle: string; action: string; fallback: string }>> = {
  monkey_coconut: { idle: SPRITE.kidStand, action: SPRITE.kidThrow, fallback: '🧒' },
  soccer: { idle: SPRITE.kidStand, action: SPRITE.kidKick, fallback: '🧒' },
  archery: { idle: SPRITE.kidArchery, action: SPRITE.kidArchery, fallback: '🏹' },
  red_light_green_light: { idle: SPRITE.kidStand, action: SPRITE.kidRun, fallback: '🧒' },
  photo_quiz: { idle: SPRITE.kidStand, action: SPRITE.kidJump, fallback: '🧒' },
};

export default function GamePage() {
  const params = useParams<{ game: string }>();
  const key = (params.game in GAMES ? params.game : 'monkey_coconut') as GameKey;
  const game = GAMES[key];
  const { lang, t } = useLang();
  const [word, setWord] = useState<Word>(() => pick());
  const [input, setInput] = useState('');
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [level, setLevel] = useState(1);
  const [time, setTime] = useState<number>(DURATION);
  const [playing, setPlaying] = useState(false);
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
  const [rallyStage, setRallyStage] = useState(0); // 배구 랠리: 서브→리시브→스파이크 순환
  const [resolving, setResolving] = useState(false);
  const [coins, setCoins] = useState<number | null>(null);
  const [gain, setGain] = useState<{ n: number; pts: number } | null>(null);
  const [arrowShot, setArrowShot] = useState<{ x: number; y: number; n: number; ok: boolean } | null>(null);
  const resolveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const savedRef = useRef(false);
  const stateRef = useRef({ score, correct, maxCombo, level });
  stateRef.current = { score, correct, maxCombo, level };

  const choices = useMemo(() => {
    const sameCategory = WORDS.filter((w) => w.key !== word.key && w.category === word.category);
    const pool = sameCategory.length >= 3 ? sameCategory : WORDS.filter((w) => w.key !== word.key);
    const others = [...pool].sort(() => Math.random() - 0.5).slice(0, 3);
    return [...others, word].sort(() => Math.random() - 0.5);
  }, [word]);

  const saveScore = useCallback(async (finalScore: number, finalCorrect: number, finalCombo: number, finalLevel: number) => {
    if (savedRef.current) return;
    savedRef.current = true;
    if (finalScore <= 0) return;
    const res = await fetch('/api/scores', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        gameKey: key, language: lang, score: finalScore,
        correctCount: finalCorrect, maxCombo: finalCombo,
        levelReached: finalLevel, durationSec: DURATION,
      }),
    }).catch(() => null);
    if (res?.ok) {
      const data = (await res.json().catch(() => ({}))) as { rewardCoins?: number };
      setSaveNote(`${t.scoreSaved}${data.rewardCoins ? ` · 🪙 +${data.rewardCoins} ${t.coinsEarned}` : ''}`);
    } else if (res?.status === 401) {
      setSaveNote(t.guestScoreNotSaved);
    } else {
      setSaveNote(t.errServer);
    }
  }, [key, lang, t]);

  const finish = useCallback(() => {
    setPlaying(false);
    const s = stateRef.current;
    void saveScore(s.score, s.correct, s.maxCombo, s.level);
  }, [saveScore]);

  // 실제 보유 코인을 HUD에 표시합니다(게스트는 표시 없음).
  useEffect(() => {
    fetch('/api/auth/me').then((r) => r.json())
      .then((d: { student?: { coins: number } | null }) => setCoins(d.student?.coins ?? null))
      .catch(() => {});
  }, [saveNote]);

  useEffect(() => {
    if (!playing || key === 'maze') return;
    if (time <= 0) { finish(); return; }
    const id = setTimeout(() => setTime((v) => v - 1), 1000);
    return () => clearTimeout(id);
  }, [playing, time, finish, key]);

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
      setInput('');
      const started = Date.now();
      const tick = () => {
        if (!alive || freezeRef.current.ok) return;
        const left = 3 - (Date.now() - started) / 1000;
        setFreezeLeft(Math.max(left, 0));
        if (left <= 0) {
          freezeRef.current.lives -= 1;
          setLives(freezeRef.current.lives);
          setCombo(0); setLastOk(false); playSound('wrong');
          setFeedback(`💔 ${t.movedCaught}`);
          if (freezeRef.current.lives <= 0) { finish(); return; }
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
      if (e.key.toUpperCase() === freezeRef.current.key) {
        freezeRef.current.ok = true;
        setHolding(true); setFrozenOk(true); setLastOk(true); playSound('correct');
        setFeedback(`🧊 ${t.frozen}`);
        setScore((v) => v + 50);
        setGain((g) => ({ n: (g?.n ?? 0) + 1, pts: 50 }));
      }
    };
    const up = (e: KeyboardEvent) => {
      if (e.key.toUpperCase() === freezeRef.current.key) setHolding(false);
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

  // 배구: 플레이 중 서브→리시브→스파이크 포즈가 랠리처럼 순환합니다.
  useEffect(() => {
    if (!playing || key !== 'volleyball') return;
    const id = setInterval(() => setRallyStage((s) => (s + 1) % 3), 950);
    return () => clearInterval(id);
  }, [playing, key]);

  useEffect(() => () => { if (resolveTimer.current) clearTimeout(resolveTimer.current); }, []);

  const start = () => {
    if (resolveTimer.current) clearTimeout(resolveTimer.current);
    setResolving(false);
    setScore(0); setCombo(0); setMaxCombo(0); setCorrect(0); setLevel(1);
    setTime(DURATION); setInput(''); setWord(pick()); setFeedback(''); setSaveNote('');
    setLastOk(null); savedRef.current = false; setLives(3); freezeRef.current.lives = 3; setPlaying(true);
  };

  const hit = (ok: boolean) => {
    if (!playing || resolving) return;
    if (key === 'red_light_green_light' && dollWatching) {
      setCombo(0); setLastOk(false);
      setFeedback(`🚫 ${t.dollWatching}`);
      setInput('');
      return;
    }
    setLastOk(ok);
    playSound(ok ? 'correct' : 'wrong');
    if (ok) {
      const nextCombo = combo + 1;
      const nextCorrect = correct + 1;
      const nextLevel = 1 + Math.floor(nextCorrect / 5);
      setCombo(nextCombo);
      setMaxCombo((m) => Math.max(m, nextCombo));
      setCorrect(nextCorrect);
      if (nextLevel > level) setFeedback(`🎉 ${t.levelUp} ${nextLevel}`);
      else if (key === 'monkey_coconut') setFeedback(t.monkeyHappy);
      else if (key === 'soccer') setFeedback(t.goal);
      else setFeedback(t.correct);
      setLevel(nextLevel);
      const pts = (100 + nextCombo * 10) * nextLevel;
      setScore((s) => s + pts);
      setGain({ n: shot + 1, pts });
      setShot((n) => n + 1);
      // 투사체가 목표에 닿은 뒤에야 다음 단어로 교체합니다.
      setResolving(true);
      resolveTimer.current = setTimeout(() => {
        setWord((w) => pick(w));
        setLastOk(null);
        setResolving(false);
      }, 850);
    } else {
      setCombo(0);
      setFeedback(key === 'soccer' ? `🧤 ${t.saved}` : `💦 ${t.wrong}`);
      setResolving(true);
      resolveTimer.current = setTimeout(() => { setLastOk(null); setResolving(false); }, 550);
    }
    setInput('');
  };

  if (key === 'maze') {
    return (
      <Stage bg={game.bg} variant="game">
        <MazeGame onFinish={(s, c, comboMax) => void saveScore(s, c, comboMax, 1)} />
        {saveNote && (
          <div className="absolute bottom-[2%] left-0 right-0 center-box">
            <span className="panel px-4 py-1 font-bold">{saveNote}</span>
          </div>
        )}
      </Stage>
    );
  }

  const fever = combo >= POLICY.feverCombo;
  const projectile = PROJECTILE[key];
  // 원숭이: 맞힐수록 야자수 오르내리기 단계 포즈가 아래 단계로 내려갑니다.
  const MONKEY_CLIMB = [SPRITE.monkeyClimb1, SPRITE.monkeyClimb2, SPRITE.monkeyClimb3, SPRITE.monkeyClimb4];
  const monkeyStage = Math.min(3, Math.floor(correct / 3));
  const monkeySrc = MONKEY_CLIMB[monkeyStage];
  const monkeyFallback = lastOk === null ? '🐵' : lastOk ? (fever ? '🤩' : '😄') : '😮';
  const kidPose = KID_POSE[key];
  const kidSrc = kidPose ? (resolving && lastOk ? kidPose.action : kidPose.idle) : null;
  // 배구 랠리 포즈: 정답 순간 환호, 평소에는 서브→리시브→스파이크 순환
  const VOLLEY_POSES = [SPRITE.kidVolleyballServe, SPRITE.kidVolleyballReceive, SPRITE.kidVolleyballSpike];
  const volleySrc = resolving && lastOk ? SPRITE.kidVolleyballCheer : VOLLEY_POSES[rallyStage];
  // 축구 골키퍼: 평소 준비 자세, 오답 시 왼쪽/오른쪽 다이빙으로 막습니다.
  const keeperDiveSrc = shot % 2 === 0 ? SPRITE.keeperDiveLeft : SPRITE.keeperDiveRight;

  // 게임 종료: victory 장면의 명패·버튼 칸에 결과와 다시 하기/게임 선택을 얹습니다.
  if (!playing && time <= 0) {
    return (
      <Stage bg={UI_ASSETS.victory} variant="game">
        <div className="relative h-full">
          <span className="absolute left-1/2 top-[8%] -translate-x-1/2 pointer-events-none">
            <Sprite src={SPRITE.confetti} className="w-[14cqh] h-[14cqh]" />
          </span>
          <div className="absolute left-1/2 top-[68%] -translate-x-1/2 -translate-y-1/2 center-box flex-col gap-[0.4cqh] w-[52%]">
            <span className="font-black text-[#5a4632] text-[4.2cqh] leading-tight">
              {t.result}: <CountUp value={score} />
              <span className="ml-[1cqw]">
                {[0, 1, 2].map((i) => (
                  <span key={i} className="star-pop" style={{ animationDelay: `${i * 0.25}s` }}>
                    <Sprite src={i < starsForScore(score) ? SPRITE.star : SPRITE.starEmpty} className="w-[5cqh] h-[5cqh] inline-block" />
                  </span>
                ))}
              </span>
            </span>
            {saveNote && <span className="font-bold text-[#5a4632] text-[2.3cqh]">{saveNote}</span>}
          </div>
          <button onClick={start} className="slot-btn text-white text-[3.4cqh]"
            style={{ left: '31%', top: '89%', width: '34%', height: '11%', textShadow: '0.28cqh 0.28cqh 0 rgba(0,0,0,.45)' }}>
            {t.again}
          </button>
          <Link href="/games" className="slot-btn text-[#5a4632] text-[3.4cqh]"
            style={{ left: '69%', top: '89%', width: '34%', height: '11%' }}>
            {t.games}
          </Link>
        </div>
      </Stage>
    );
  }

  return (
    <Stage bg={game.bg} variant="game">
      <div className={`relative h-full ${fever ? 'fever-stage' : ''}`}>
        {shot > 0 && resolving && lastOk && key === 'monkey_coconut' && projectile && (
          <span key={shot} aria-hidden className={`absolute z-20 pointer-events-none ${key === 'monkey_coconut' ? 'coconut-arc' : 'arrow-fly'}`}
            style={key === 'monkey_coconut' ? { left: '20%', top: '62%' } : { left: '21%', top: '62%' }}>
            <Sprite src={projectile.src} className="w-[6.5cqh] h-[6.5cqh]" />
          </span>
        )}
        {/* 배경 상단 HUD 슬롯 실제 수치: 코인 / 트로피=점수 / 시계=시간, 하트 자리=콤보 */}
        <span className="hud-slot text-[2.9cqh]" style={{ left: '15.5%' }}>
          {key === 'red_light_green_light' ? <Hearts lives={Math.max(lives, 0)} /> : (
            <span className="flex items-center gap-[0.4cqw]">
              {fever && <Sprite src={SPRITE.flame} className="flame-flicker w-[3.8cqh] h-[3.8cqh]" />}
              {`×${combo}${fever ? ` ${t.fever}` : ''}`}
            </span>
          )}
        </span>
        <span className="hud-slot text-[2.9cqh]" style={{ left: '42%' }}>
          <span key={gain?.n ?? 0} className={gain ? 'coin-pop flex items-center' : 'flex items-center'}>
            <Sprite src={SPRITE.coin} className="w-[3.4cqh] h-[3.4cqh]" />
          </span>
          {coins ?? 0}
        </span>
        <span className="hud-slot text-[2.9cqh]" style={{ left: '67%' }}><CountUp value={score} /></span>
        <span className={`hud-slot text-[2.9cqh] ${playing && time <= 10 ? 'timer-urgent' : ''}`} style={{ left: '86.5%' }}>{time}</span>
        {gain && playing && (
          <span key={gain.n} className="score-float absolute left-[67%] top-[9%] z-30 font-black text-[3.4cqh] text-[#ffe082] pointer-events-none"
            style={{ textShadow: '0.28cqh 0.28cqh 0 rgba(0,0,0,.55)' }}>+{gain.pts}</span>
        )}
        {resolving && lastOk && (
          <span key={`spark-${shot}`} className="sparkle-burst absolute left-1/2 top-[62%] z-30 pointer-events-none">
            <Sprite src={SPRITE.sparkle} className="w-[11cqh] h-[11cqh]" />
          </span>
        )}
        <span className="absolute left-1/2 top-[11%] -translate-x-1/2 center-box font-black text-white title-shadow text-[3.4cqh] whitespace-nowrap">
          {game.name[lang]} · {t.level} {level}
        </span>

        {(key === 'monkey_coconut' || key === 'soccer' || key === 'photo_quiz' || key === 'archery') && (
          <span className="ambient-fly absolute left-0 top-[24%] z-10 pointer-events-none" aria-hidden>
            <Sprite src={SPRITE.butterfly} className="w-[5cqh] h-[5cqh]" />
          </span>
        )}
        {/* 장면 캐릭터와 겹치지 않게 반응 스프라이트만 얹습니다 */}
        {key === 'monkey_coconut' && (
          <span className={`absolute monkey-wrap ${resolving && lastOk ? 'monkey-happy' : resolving && lastOk === false ? 'monkey-surprised' : ''}`}
            style={{ left: '74%', top: `${23 + monkeyStage * 5}%` }}>
            <Sprite src={resolving && lastOk ? SPRITE.monkeyCelebrate : monkeySrc} className="h-[21cqh] w-auto" />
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
            <span className="absolute" style={{ left: '45.5%', top: '46%' }}>
              {resolving ? (
                <Sprite key={`${keeperDiveSrc}-${shot}`} src={keeperDiveSrc}
                  className={`h-[16cqh] w-auto ${shot % 2 === 0 ? 'keeper-dive-l' : 'keeper-dive-r'}`} />
              ) : (
                <Sprite src={SPRITE.keeperReady} className="h-[16cqh] w-auto keeper-idle" />
              )}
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
        {key === 'volleyball' && (
          <>
            {/* 배경에 그려진 공과 궤적 자국을 구름 장식으로 가려 움직이는 공 하나만 보이게 합니다 */}
            <span className="absolute pointer-events-none" style={{ left: '43%', top: '30%', transform: 'translate(-50%,-50%)' }} aria-hidden>
              <Sprite src="/sprites/decorations/13.webp" className="w-[24cqw] max-h-[13cqh]" />
            </span>
            {playing && (
              <span key={`vball-${shot}-${resolving ? 'drop' : 'rally'}`} aria-hidden
                className={`absolute z-20 pointer-events-none ${resolving ? (lastOk ? 'volley-drop-right' : 'volley-drop-left') : 'volley-rally'}`}
                style={{ left: '32%', top: '58%' }}>
                <Sprite src={SPRITE.volleyball} className="w-[7cqh] h-[7cqh]" />
              </span>
            )}
            {/* 정답 순간 네트 앞에서 스파이크 포즈 */}
            {resolving && lastOk && (
              <span key={`spike-${shot}`} className="absolute kid-action pointer-events-none" style={{ left: '36%', top: '34%' }}>
                <Sprite src={SPRITE.kidVolleyballSpike} className="h-[17cqh] w-auto" />
              </span>
            )}
          </>
        )}
        {key === 'red_light_green_light' && (
          <>
            <span className="notice-pill center-box absolute left-1/2 top-[17%] -translate-x-1/2 font-black text-[2.8cqh] gap-2 z-20">
              <Sprite src={dollWatching ? SPRITE.flagRed : SPRITE.flagGreen} fallback={dollWatching ? '🔴' : '🟢'} className="w-[4cqh] h-[4cqh]" />
              {dollWatching ? t.redLight : t.greenLight}
            </span>
            {playing && dollWatching && (
              <div className="panel center-box flex-col gap-[0.5cqh] px-[2.4cqw] py-[1cqh] absolute left-1/2 top-[38%] -translate-x-1/2 -translate-y-1/2 z-30">
                <span className="font-black text-[2.5cqh]">{frozenOk ? `🧊 ${t.frozen}` : t.freezeKeyHint}</span>
                <span className={`game-btn center-box min-w-[9cqw] min-h-[10cqh] text-[6cqh] leading-none ${holding ? 'primary' : ''}`}>{freezeKey}</span>
                <span className="font-black text-[2.6cqh]">{frozenOk ? '✓' : `${freezeLeft.toFixed(1)}s`}</span>
              </div>
            )}
            {/* 술래 인형: 배경 인형 자리에 겹쳐 앞/뒷모습이 rotateY로 돌아섭니다 */}
            <span key={dollWatching ? 'front' : 'back'} className="doll-turn absolute z-20 pointer-events-none" style={{ left: '84.5%', top: '26%' }}>
              <Sprite src={dollWatching ? SPRITE.dollFront : SPRITE.dollBack} className="h-[42cqh] w-auto" />
            </span>
            {/* 배경 아이들 자리에 스프라이트 아이를 겹쳐 달리기/정지 모션 */}
            {[8, 25, 42, 60].map((x, i) => (
              <span key={x} className={`absolute pointer-events-none ${playing && !dollWatching ? 'kid-run-bob' : ''}`}
                style={{ left: `${x + Math.min(correct * 1.2, 10)}%`, top: '51%', animationDelay: `${i * 0.09}s`, transition: 'left .7s ease' }}>
                <Sprite src={playing && !dollWatching ? SPRITE.kidRun : SPRITE.kidStand} className="h-[19cqh] w-auto" />
              </span>
            ))}
          </>
        )}

        {playing && key === 'archery' ? (
          <>
            {/* 제시 단어: 상단 배너 슬롯 */}
            <div className="absolute left-1/2 top-[23%] -translate-x-1/2 -translate-y-1/2 center-box font-black text-[#5a4632] text-[4.6cqh] whitespace-nowrap z-20">
              {word[lang]}
            </div>
            {/* 움직이는 단어 박스: 배경 표지판 자리에서 흔들리고, 레벨이 오르면 빨라집니다 */}
            {choices.map((c, i) => {
              const spots = [{ x: 36, y: 40 }, { x: 61, y: 49 }, { x: 83, y: 37 }, { x: 79, y: 63 }];
              const spot = spots[i];
              const isTarget = arrowShot && arrowShot.n === shot + 1 && Math.abs(arrowShot.x - spot.x) < 1;
              return (
                <button key={c.key} disabled={resolving} aria-label={c[lang]}
                  onClick={() => { setArrowShot({ x: spot.x, y: spot.y, n: shot + 1, ok: c.key === word.key }); hit(c.key === word.key); }}
                  className={`slot-btn ${i % 2 ? 'box-bob' : 'box-sway'} ${resolving && isTarget && !arrowShot.ok ? 'box-shake' : ''} text-[#5a4632] text-[3.4cqh] whitespace-nowrap`}
                  style={{ left: `${spot.x}%`, top: `${spot.y}%`, width: '19%', height: '13%', animationDuration: `${Math.max(1.1, 2.6 - level * 0.35)}s`, animationDelay: `${i * 0.3}s` }}>
                  {c[lang]}
                  {resolving && isTarget && (
                    <Sprite src={arrowShot.ok ? SPRITE.check : SPRITE.cross} className="feedback-pop absolute -right-[1cqw] -top-[2cqh] w-[5cqh] h-[5cqh]" />
                  )}
                </button>
              );
            })}
            {/* 화살: 활에서 클릭한 박스까지 날아갑니다 */}
            {arrowShot && resolving && (
              <span key={arrowShot.n} aria-hidden className="arrow-to absolute z-30 pointer-events-none"
                style={{
                  left: '21%', top: '62%',
                  ['--dx' as string]: `${arrowShot.x - 21}cqw`,
                  ['--dy' as string]: `${arrowShot.y - 62}cqh`,
                  ['--rot' as string]: `${Math.atan2((arrowShot.y - 62) * 9, (arrowShot.x - 21) * 16) * 180 / Math.PI}deg`,
                } as React.CSSProperties}>
                <Sprite src={SPRITE.arrow} className="w-[7cqh] h-[7cqh]" />
              </span>
            )}
          </>
        ) : playing ? (
          game.mode === 'choice' ? (
            <>
              {/* 사진 퀴즈: 배경 액자 슬롯에 사진, 오른쪽 돌 슬롯 4개에 보기 */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <span className="absolute overflow-hidden" style={{ left: '36.2%', top: '47.5%', width: '25%', height: '36%', transform: 'translate(-50%,-50%)' }}>
                <img key={word.key} src={word.photo} alt="" className="w-full h-full object-cover" decoding="async" />
              </span>
              <span className="absolute center-box text-[1.5cqh] font-bold text-white title-shadow truncate"
                style={{ left: '36.2%', top: '67.5%', transform: 'translate(-50%,-50%)', maxWidth: '30%' }}>
                {t.photoCredit}: {word.creditTitle.replace('File:', '')} · {word.license}
              </span>
              {choices.map((c, i) => (
                <button key={c.key} disabled={resolving} onClick={() => hit(c.key === word.key)}
                  className="slot-btn items-center justify-center text-center text-[#fff8e1] text-[3.2cqh] disabled:opacity-70"
                  style={{ left: '71.5%', top: `${29 + i * 12.5}%`, width: '27%', height: '10%', textShadow: '0.28cqh 0.28cqh 0 rgba(0,0,0,.45)' }}>
                  {c[lang]}
                </button>
              ))}
            </>
          ) : (
            <>
              {/* 단어 표시 */}
              <div key={`${word.key}-${shot}`}
                className={`absolute ${key === 'archery' ? 'left-[61%] top-[49%]' : 'left-1/2 top-[74%]'} -translate-x-1/2 -translate-y-1/2 title-pill center-box font-black text-[5cqh] px-[3cqw] leading-tight whitespace-nowrap ${key === 'archery' ? (resolving && lastOk ? 'target-hit' : 'target-move') : ''}`}>
                {word[lang]}
              </div>
              {/* 입력: 배경 하단 돌 슬롯 안 */}
              <input autoFocus disabled={resolving} value={input} onChange={(e) => { setInput(e.target.value); if (e.target.value.trim() === word[lang]) hit(true); }}
                onKeyDown={(e) => { if (e.key === 'Enter') hit(input.trim() === word[lang]); }}
                placeholder={t.typeWord} aria-label={t.typeWord}
                className="absolute left-1/2 top-[90.5%] -translate-x-1/2 -translate-y-1/2 w-[50%] h-[8%] bg-transparent border-none outline-none center-box text-center text-[#fff8e1] font-black text-[3.6cqh] placeholder:text-white/60"
                style={{ textShadow: '0.28cqh 0.28cqh 0 rgba(0,0,0,.45)' }} />
            </>
          )
        ) : (
          <div className="absolute left-1/2 top-[52%] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-[1.6cqh] z-20">
            {time <= 0 && (
              <div className="panel center-box flex-col gap-[0.8cqh] px-[3cqw] py-[1.4cqh] font-black text-[3.6cqh] leading-tight">
                <span>{t.result}: {score}</span>
                <span>
                  {[0, 1, 2].map((i) => (
                    <span key={i} className="star-pop" style={{ animationDelay: `${i * 0.22}s` }}>
                      <Sprite src={i < starsForScore(score) ? SPRITE.star : SPRITE.starEmpty} fallback={i < starsForScore(score) ? '⭐' : '☆'} className="w-[5cqh] h-[5cqh] inline-block" />
                    </span>
                  ))}
                </span>
                {saveNote && <span className="text-[2.2cqh]">{saveNote}</span>}
              </div>
            )}
            <button onClick={start} className="game-btn primary w-[22cqw] min-h-[8.6cqh] text-[3.6cqh]">
              {time <= 0 ? t.again : t.start}
            </button>
          </div>
        )}
        {playing && feedback && (
          <div className="notice-pill center-box absolute left-1/2 top-[83%] -translate-x-1/2 -translate-y-1/2 font-black text-[2.7cqh] gap-2 z-20 whitespace-nowrap">
            {lastOk !== null && <Sprite src={lastOk ? SPRITE.check : SPRITE.cross} fallback={lastOk ? '✅' : '❌'} className="feedback-pop w-[3.6cqh] h-[3.6cqh]" />}
            {feedback}
          </div>
        )}
      </div>
    </Stage>
  );
}
