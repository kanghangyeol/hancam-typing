"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useParams } from 'next/navigation';
import { Stage } from '@/components/Stage';
import { useLang } from '@/components/LanguageProvider';
import { MazeGame } from '@/components/MazeGame';
import { GAMES, WORDS, type GameKey, type Word } from '@/lib/games';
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
  const [rallyStage, setRallyStage] = useState(0); // 배구 랠리: 서브→리시브→스파이크 순환
  const [resolving, setResolving] = useState(false);
  const [coins, setCoins] = useState<number | null>(null);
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

  // 무궁화꽃: 인형이 주기적으로 돌아봅니다.
  useEffect(() => {
    if (!playing || key !== 'red_light_green_light') return;
    let alive = true;
    let timer: ReturnType<typeof setTimeout>;
    const cycle = (watching: boolean) => {
      if (!alive) return;
      setDollWatching(watching);
      timer = setTimeout(() => cycle(!watching), watching ? 1800 : 2600 + Math.random() * 1600);
    };
    cycle(false);
    return () => { alive = false; clearTimeout(timer); setDollWatching(false); };
  }, [playing, key]);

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
    setLastOk(null); savedRef.current = false; setPlaying(true);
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
      setScore((s) => s + (100 + nextCombo * 10) * nextLevel);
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

  return (
    <Stage bg={game.bg} variant="game">
      <div className={`h-full flex flex-col items-center justify-between px-[13%] py-[1cqh] relative ${fever ? 'fever-stage' : ''}`}>
        {shot > 0 && projectile && (
          <span key={shot} className={`projectile ${projectile.straight ? 'projectile-straight' : ''}`} aria-hidden>
            <Sprite src={projectile.src} fallback={projectile.emoji} className="w-[7cqh] h-[7cqh]" />
          </span>
        )}
        <div className={`panel center-box hud gap-x-5 gap-y-1 flex-wrap px-6 py-2 font-black text-[2.7cqh] leading-tight max-w-full ${fever ? 'fever' : ''}`}>
          <span className="flex items-center gap-1"><Sprite src={SPRITE.trophy} fallback="🏆" className="w-[3.4cqh] h-[3.4cqh]" />{t.score} {score}</span>
          <span className="flex items-center gap-1">{fever && <Sprite src={SPRITE.flame} fallback="🔥" className="w-[3.2cqh] h-[3.2cqh]" />}{t.combo} ×{combo}{fever ? ` ${t.fever}` : ''}</span>
          <span>{t.level} {level}</span>
          {coins !== null && <span className="flex items-center gap-1"><Sprite src={SPRITE.coin} fallback="🪙" className="w-[3.2cqh] h-[3.2cqh]" />{coins}</span>}
          <span className="flex items-center gap-1"><Sprite src={SPRITE.timer} fallback="⏰" className="w-[3.2cqh] h-[3.2cqh]" />{time}</span>
        </div>

        <div className="flex flex-col items-center gap-2 w-full min-h-0">
          <div className="title-pill center-box font-black text-[3.8cqh] leading-tight">
            {game.name[lang]}
          </div>

          <div className="relative flex items-end justify-center gap-[4cqw] min-h-[15cqh]">
            {kidSrc && kidPose && key !== 'red_light_green_light' && (
              <Sprite key={kidSrc} src={kidSrc} fallback={kidPose.fallback}
                className={`h-[15cqh] w-auto ${resolving && lastOk ? 'kid-action' : ''}`} />
            )}
            {key === 'monkey_coconut' && (
              <span className={lastOk === null ? 'inline-block' : lastOk ? 'monkey-happy inline-block' : 'monkey-surprised inline-block'}>
                <Sprite key={monkeySrc} src={monkeySrc} fallback={monkeyFallback} className="h-[23cqh] w-auto text-[clamp(40px,6vw,72px)]" />
              </span>
            )}
            {key === 'soccer' && (
              resolving && lastOk === false ? (
                <Sprite key={keeperDiveSrc} src={keeperDiveSrc} fallback="🧤" className="h-[15cqh] w-auto keeper-dive" />
              ) : (
                <div className="relative leading-none">
                  <span className="text-[clamp(64px,9vw,110px)]">🥅</span>
                  <span className="absolute left-1/2 bottom-[2%] -translate-x-1/2 keeper-idle">
                    <Sprite src={SPRITE.keeperReady} fallback="🧤" className="h-[12cqh] w-auto text-[clamp(28px,4vw,48px)]" />
                  </span>
                </div>
              )
            )}
            {key === 'volleyball' && (
              <>
                <Sprite key={volleySrc} src={volleySrc} fallback="🧒"
                  className={`h-[15cqh] w-auto ${resolving && lastOk ? 'kid-action' : ''}`} />
                <span className="ball-rally inline-block">
                  <Sprite src={SPRITE.volleyball} fallback="🏐" className="h-[9cqh] w-[9cqh] text-[clamp(34px,5vw,58px)]" />
                </span>
              </>
            )}
            {key === 'archery' && (
              <Sprite src={SPRITE.target} fallback="🎯" className={`h-[13cqh] w-auto ${resolving && lastOk ? 'target-hit' : ''}`} />
            )}
            {key === 'red_light_green_light' && playing && (
              <>
                <div className="relative w-[34cqw] h-[15cqh]">
                  <Sprite src={dollWatching ? SPRITE.dollFront : SPRITE.dollBack} fallback={dollWatching ? '👧' : '🎀'}
                    className="absolute right-0 bottom-0 h-[15cqh] w-auto doll-flip" />
                  <Sprite src={dollWatching ? SPRITE.kidStand : SPRITE.kidRun} fallback="🧒"
                    className="absolute bottom-0 h-[12cqh] w-auto transition-all duration-700"
                    style={{ left: `${Math.min(correct * 6, 62)}%` }} />
                </div>
                <div className={`panel center-box gap-3 px-5 py-1 font-black transition-colors duration-300 ${dollWatching ? '!bg-red-300' : '!bg-green-300'}`}>
                  <Sprite src={dollWatching ? SPRITE.flagRed : SPRITE.flagGreen} fallback={dollWatching ? '🔴' : '🟢'} className="w-[4cqh] h-[4cqh]" />
                  <span>{dollWatching ? t.redLight : t.greenLight}</span>
                </div>
              </>
            )}
          </div>

          {playing ? (
            <>
              {game.mode === 'choice' ? (
                <>
                  <div className="panel p-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={word.photo} alt="" className="h-[24cqh] w-auto max-w-[56cqw] object-cover rounded-lg" />
                    <div className="center-box text-[11px] opacity-70 pt-1">
                      {t.photoCredit}: {word.creditTitle.replace('File:', '')} · {word.license}
                    </div>
                  </div>
                  <div className="notice-pill center-box font-black text-[2.5cqh]">{t.chooseWord}</div>
                  <div className="grid grid-cols-2 gap-2 w-full">
                    {choices.map((c) => (
                      <button key={c.key} disabled={resolving} className="game-btn min-h-[7.6cqh] text-[3cqh] leading-tight disabled:opacity-70"
                        onClick={() => hit(c.key === word.key)}>{c[lang]}</button>
                    ))}
                  </div>
                </>
              ) : (
                <>
                  <div key={`${word.key}-${shot}`} className={`panel center-box min-w-[34cqw] min-h-[11cqh] px-8 py-3 text-[5cqh] leading-tight font-black ${key === 'archery' ? (resolving && lastOk ? 'target-hit' : 'target-move') : ''}`}>
                    {word[lang]}
                  </div>
                  <input autoFocus disabled={resolving} value={input} onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') hit(input.trim() === word[lang]); }}
                    placeholder={t.typeWord}
                    className="panel center-box w-full min-h-[7.2cqh] py-2 text-[3.2cqh] font-bold outline-none" />
                </>
              )}
              <div className="notice-pill center-box font-black min-h-[5.4cqh] text-[2.6cqh] gap-2">{feedback && lastOk !== null && <Sprite src={lastOk ? SPRITE.check : SPRITE.cross} fallback={lastOk ? '✅' : '❌'} className="w-7 h-7" />}{feedback}</div>
            </>
          ) : (
            <div className="flex flex-col items-center gap-2">
              {time <= 0 && (
                <div className="panel center-box flex-col gap-[0.8cqh] px-8 py-3 font-black text-[3.4cqh] leading-tight">
                  <span>{t.result}: {score}</span>
                  <span>
                    {[0, 1, 2].map((i) => (
                      <span key={i} className="star-pop" style={{ animationDelay: `${i * 0.22}s` }}>
                        <Sprite src={i < starsForScore(score) ? SPRITE.star : SPRITE.starEmpty} fallback={i < starsForScore(score) ? '⭐' : '☆'} className="w-[4.5cqh] h-[4.5cqh] inline-block" />
                      </span>
                    ))}
                  </span>
                  {saveNote && <span className="text-[clamp(13px,1.7vw,19px)]">{saveNote}</span>}
                </div>
              )}
              <button onClick={start} className="game-btn primary min-h-[8cqh] px-[3cqw] text-[3.4cqh]">
                {time <= 0 ? t.again : t.start}
              </button>
            </div>
          )}
        </div>
        <div />
      </div>
    </Stage>
  );
}
