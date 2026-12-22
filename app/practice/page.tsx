"use client";
import { useEffect, useMemo, useRef, useState } from 'react';
import { Butterflies } from '@/components/Butterflies';
import { Stage } from '@/components/Stage';
import { useLang } from '@/components/LanguageProvider';
import { VirtualKeyboard } from '@/components/VirtualKeyboard';
import { StrokeChips, TypedText, showKey, useKeyTyper } from '@/components/KeyTyper';
import { UI_ASSETS } from '@/lib/games';
import { ANTHEMS, textCount, textFor, graphemes, typingStats, type TypingMode } from '@/lib/typing';
import { starsForAccuracy } from '@/lib/policy';
import { SPRITE, Sprite } from '@/components/Sprite';
import { ResultScreen, typingValue } from '@/components/Ranking';
import { secText } from '@/lib/goals';
import { playSound } from '@/lib/sound';
import { sendRecord } from '@/lib/net';

type Lesson = Exclude<TypingMode, 'anthem'> | 'cambodia' | 'korea';

export default function PracticePage() {
  const { lang, t } = useLang();
  const [lesson, setLesson] = useState<Lesson>('position');
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [done, setDone] = useState(false);
  const [saveNote, setSaveNote] = useState('');
  const [showHands, setShowHands] = useState(true);
  const [showLetters, setShowLetters] = useState(true);
  const startRef = useRef<number | null>(null);
  const round = useRef(0);
  const [between, setBetween] = useState(false);
  const set = useRef<{ sec: number; chars: number; pos: number; errors: number; saves: Promise<number>[] }>({ sec: 0, chars: 0, pos: 0, errors: 0, saves: [] });

  const anthem = ANTHEMS.find((a) => a.key === lesson);
  const mode: TypingMode = anthem ? 'anthem' : (lesson as TypingMode);
  // 모드마다 몇 번째 글을 치고 있는지. 아이가 마지막으로 고른 글을 기억합니다
  const [pick, setPick] = useState<Record<string, number>>({});
  const count = textCount(mode, lang);
  const n = Math.min(count - 1, pick[`${mode}-${lang}`] ?? 0);
  const target = anthem ? anthem.text : textFor(mode, lang, n);
  const choose = (next: number, auto = false) => {
    if (!auto) { newSet(); setDone(false); }
    const all = { ...pick, [`${mode}-${lang}`]: (next + count) % count };
    setPick(all);
    try { localStorage.setItem('hancam-texts', JSON.stringify(all)); } catch { /* 기억 못 해도 연습은 됩니다 */ }
  };
  // 국가는 화면 언어와 상관없이 그 나라 글자 자판을 보여줍니다
  const layout = lesson === 'cambodia' ? 'km' : lesson === 'korea' ? 'ko' : lang;
  const length = useMemo(() => graphemes(target).length, [target]);

  const typer = useKeyTyper(target, {
    enabled: !done && !between,
    onRight: () => { if (!startRef.current) { startRef.current = Date.now(); setStartedAt(startRef.current); } },
    onWrong: () => playSound('wrong'),
    onDone: () => void save(),
  });
  const stats = typingStats(target, typer.pos, typer.errors, elapsed);

  useEffect(() => {
    setShowHands(localStorage.getItem('hancam-hands') !== '0');
    setShowLetters(localStorage.getItem('hancam-keys') !== '0');
    try { setPick(JSON.parse(localStorage.getItem('hancam-texts') ?? '{}') as Record<string, number>); } catch { /* 처음 글부터 */ }
  }, []);

  /** 지금 글을 처음부터. 결과 화면은 그대로 둡니다 */
  const clear = () => {
    typer.reset(); startRef.current = null;
    setStartedAt(null); setElapsed(0); setBetween(false);
  };
  useEffect(() => { clear(); /* 글이 바뀌면 처음부터 */ // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target]);
  /** 모드의 글을 이어서 치는 한 묶음. 마지막 글까지 끝내면 결과 화면에 합계를 보여줍니다 */
  const newSet = () => {
    round.current += 1;
    set.current = { sec: 0, chars: 0, pos: 0, errors: 0, saves: [] };
    setSaveNote('');
  };
  useEffect(() => { newSet(); setDone(false); }, [lesson, lang]);
  const restart = () => { newSet(); clear(); setDone(false); };

  useEffect(() => {
    if (!startedAt || done || between) return;
    const id = setInterval(() => setElapsed(Math.floor((Date.now() - startedAt) / 1000)), 500);
    return () => clearInterval(id);
  }, [startedAt, done, between]);

  const save = () => {
    const sec = Math.max(0.5, (Date.now() - (startRef.current ?? Date.now())) / 1000);
    setElapsed(sec); playSound('done');
    const final = typingStats(target, typer.strokes.length, typer.errors, sec);
    const all = set.current;
    all.sec += sec; all.chars += final.total; all.pos += typer.strokes.length; all.errors += typer.errors;
    // 기록은 글마다 따로 저장하고, 화면은 기다리지 않고 다음 글로 넘어갑니다
    all.saves.push(sendRecord('/api/typing', { mode, n, language: layout, accuracy: final.accuracy, elapsedSec: sec })
      .then(({ res, later }) => (res?.ok ? 0 : res?.status === 401 ? 1 : later ? 2 : 3)));
    if (n < count - 1) {
      setBetween(true);
      setTimeout(() => { if (set.current === all) choose(n + 1, true); }, 1100);
      return;
    }
    setDone(true);
    const mine = round.current;
    choose(0, true); // 다음에 다시 하면 첫 글부터
    void Promise.all(all.saves).then((codes) => {
      if (mine !== round.current) return;
      const worst = Math.max(...codes);
      setSaveNote([t.recordSaved, t.guestScoreShort, t.saveLater, t.errServer][worst]);
    });
  };

  const progress = typer.strokes.length ? Math.round((typer.pos / typer.strokes.length) * 100) : 0;
  const lessons: [Lesson, string][] = [
    ['position', t.position], ['word', t.word], ['short', t.shortText], ['long', t.longText],
    ['cambodia', t.cambodiaAnthem], ['korea', t.koreaAnthem],
  ];
  const bad = typer.result?.ok === false;
  const total = set.current;
  const setSpeed = total.sec ? Math.round((total.chars / (total.sec / 60)) * 10) / 10 : 0;
  const setAccuracy = total.pos + total.errors ? Math.round((total.pos / (total.pos + total.errors)) * 1000) / 10 : 100;
  const nextLesson = lessons[(lessons.findIndex(([k]) => k === lesson) + 1) % lessons.length][0];

  if (done) {
    return (
      <ResultScreen board={`game=typing&mode=${anthem ? 'anthem' : lesson}&lang=${layout}`} title={lessons.find(([k]) => k === lesson)![1]} cleared
        value={secText(Math.round(total.sec * 10) / 10, t.seconds)} sub={`${t.typingSpeed} ${Math.round(setSpeed)} · ${t.accuracy} ${Math.round(setAccuracy)}%`}
        stars={starsForAccuracy(setAccuracy)} note={saveNote} saved={saveNote === t.recordSaved}
        onAgain={restart} next={{ label: t.otherLesson, onClick: () => setLesson(nextLesson) }} valueOf={typingValue(t.speedUnit)} />
    );
  }

  return (
    <Stage bg={UI_ASSETS.typingPractice} variant="practice">
      <Butterflies at="practice" />
      <div className="relative h-full">
        {/* 오른쪽 위 나무 칸 4개 */}
        {([[64.3, t.progress, `${progress}%`], [73.6, t.typingSpeed, Math.round(stats.speed)], [82.8, t.accuracy, `${Math.round(stats.accuracy)}%`], [92.2, t.time, Math.floor(elapsed)]] as const).map(([x, name, value]) => (
          <span key={x} className="absolute flex flex-col items-center justify-center font-black text-cream" style={{ left: `${x}%`, top: '7%', width: '7.8%', height: '9.6%', transform: 'translate(-50%,-50%)' }}>
            <span className="text-[1.8cqh] opacity-90 whitespace-nowrap" style={{ lineHeight: 'var(--lh)' }}>{name}</span>
            <span className="text-[3.5cqh] leading-none tabular-nums">{value}</span>
          </span>
        ))}
        <div className="progress-track" aria-hidden>
          <div className="progress-fill" style={{ width: `${progress}%` }} />
        </div>
        {/* 연습 고르기: 왼쪽 세로 목록 */}
        <nav className="side-list on-board" aria-label={t.practice} style={{ left: '3.6%', top: '25.6%', width: '14.4%', height: '45%' }}>
          {lessons.map(([key, label], i) => (
            <button key={key} aria-pressed={lesson === key} onClick={() => (lesson === key ? restart() : setLesson(key))}
              className={`game-btn compact mode-tab ${lesson === key ? 'primary' : ''} text-[2cqh]`}>
              <span className="lesson-icon"><Sprite src={`/sprites/lesson/${i + 1}.webp`} className="max-w-full max-h-full" /></span>
              <span className="fit flex-1">{label}</span>
            </button>
          ))}
        </nav>
        {/* 연습 문장: 두루마리 판 위쪽, 지금 글자의 키 순서: 판 아래쪽 */}
        <div className="practice-text absolute left-[52.6%] top-[34.5%] -translate-x-1/2 -translate-y-1/2 w-[52%] text-center font-bold text-[#4a3a26]"
          style={{ fontSize: `${length > 220 ? 2.4 : length > 90 ? 2.7 : length > 45 ? 3.3 : 4.4}cqh`, lineHeight: length > 90 ? 1.42 : 1.5 }}>
          <TypedText text={target} {...typer} />
        </div>
        {!done && (
          <div className="absolute left-[52.6%] top-[50.4%] -translate-x-1/2 -translate-y-1/2 z-20"><StrokeChips text={target} {...typer} /></div>
        )}
        {count > 1 && (
          <span className="absolute center-box gap-[0.4cqw] left-[28.6%] top-[50.4%] -translate-x-1/2 -translate-y-1/2 z-20" aria-label={t.textNo}>
            <button onClick={() => choose(n - 1)} className="text-pick" aria-label="◀">◀</button>
            <span className="center-box px-[0.8cqw] h-[4.4cqh] rounded-[1cqh] bg-[#51658a] text-cream font-black text-[2.1cqh] whitespace-nowrap tabular-nums">{t.textNo} {n + 1}/{count}</span>
            <button onClick={() => choose(n + 1)} className="text-pick" aria-label="▶">▶</button>
          </span>
        )}
        <span className="absolute center-box left-[76.6%] top-[50.4%] -translate-x-1/2 -translate-y-1/2 px-[0.8cqw] h-[4.4cqh] rounded-[1cqh] bg-[#51658a] text-cream font-black text-[2.1cqh] z-20 whitespace-nowrap">
          {stats.typedCount}/{length}
        </span>
        {between && (
          <span className="notice-pill center-box absolute left-[52.6%] top-[18.2%] -translate-x-1/2 -translate-y-1/2 font-black text-[2.4cqh] z-30 whitespace-nowrap">
            <Sprite src="/sprites/fx/star.webp" className="w-[3cqh] h-[3cqh]" />{t.niceNext} ({n + 2}/{count})
          </span>
        )}
        {typer.next && (
          <span className={`notice-pill ${bad ? 'notice-bad' : ''} center-box absolute left-[52.6%] top-[18.2%] -translate-x-1/2 -translate-y-1/2 font-black text-[2.2cqh] z-30 whitespace-nowrap`}>
            <Sprite src={bad ? SPRITE.cross : SPRITE.pencil} className="w-[2.8cqh] h-[2.8cqh]" />
            {bad ? `${t.tryAgainKey}: ${showKey(typer.next)}` : typer.pos === 0 ? `${t.practiceStartHint} · ${t.nextKey}: ${showKey(typer.next)}` : `${t.nextKey}: ${showKey(typer.next)}`}
          </span>
        )}
        <VirtualKeyboard nextChar={typer.next} showHands={showHands} showLetters={showLetters} layout={layout} result={typer.result} />
      </div>
    </Stage>
  );
}
