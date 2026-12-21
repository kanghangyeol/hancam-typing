"use client";
import { useEffect, useMemo, useRef, useState } from 'react';
import { Stage } from '@/components/Stage';
import { useLang } from '@/components/LanguageProvider';
import { VirtualKeyboard } from '@/components/VirtualKeyboard';
import { StrokeChips, TypedText, showKey, useKeyTyper } from '@/components/KeyTyper';
import { UI_ASSETS } from '@/lib/games';
import { ANTHEMS, TYPING_TEXTS, graphemes, typingStats, type TypingMode } from '@/lib/typing';
import { starsForAccuracy } from '@/lib/policy';
import { SPRITE, Sprite } from '@/components/Sprite';
import { HudCell } from '@/components/HudFx';
import { Confetti } from '@/components/Effects';
import { mascot } from '@/components/Frames';
import { playSound } from '@/lib/sound';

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

  const anthem = ANTHEMS.find((a) => a.key === lesson);
  const target = anthem ? anthem.text : TYPING_TEXTS[lesson as Exclude<TypingMode, 'anthem'>][lang];
  // 국가는 화면 언어와 상관없이 그 나라 글자 자판을 보여줍니다
  const layout = lesson === 'cambodia' ? 'km' : lesson === 'korea' ? 'ko' : lang;
  const length = useMemo(() => graphemes(target).length, [target]);

  const typer = useKeyTyper(target, {
    enabled: !done,
    onRight: () => { if (!startRef.current) { startRef.current = Date.now(); setStartedAt(startRef.current); } },
    onWrong: () => playSound('wrong'),
    onDone: () => void save(),
  });
  const stats = typingStats(target, typer.pos, typer.errors, elapsed);

  useEffect(() => {
    setShowHands(localStorage.getItem('hancam-hands') !== '0');
    setShowLetters(localStorage.getItem('hancam-keys') !== '0');
  }, []);

  const clear = () => {
    typer.reset(); startRef.current = null;
    setStartedAt(null); setElapsed(0); setDone(false); setSaveNote('');
  };
  useEffect(() => { clear(); /* 글이 바뀌면 처음부터 */ // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target]);

  useEffect(() => {
    if (!startedAt || done) return;
    const id = setInterval(() => setElapsed(Math.floor((Date.now() - startedAt) / 1000)), 500);
    return () => clearInterval(id);
  }, [startedAt, done]);

  const save = async () => {
    const durationSec = Math.max(1, Math.round((Date.now() - (startRef.current ?? Date.now())) / 1000));
    setElapsed(durationSec); setDone(true); playSound('done');
    const final = typingStats(target, typer.strokes.length, typer.errors, durationSec);
    const res = await fetch('/api/typing', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mode: anthem ? 'anthem' : lesson, language: layout, speed: final.speed, accuracy: final.accuracy, durationSec }),
    }).catch(() => null);
    setSaveNote(res?.ok ? t.recordSaved : res?.status === 401 ? t.recordNotSaved : t.errServer);
  };

  const progress = typer.strokes.length ? Math.round((typer.pos / typer.strokes.length) * 100) : 0;
  const lessons: [Lesson, string][] = [
    ['position', t.position], ['word', t.word], ['short', t.shortText], ['long', t.longText],
    ['cambodia', t.cambodiaAnthem], ['korea', t.koreaAnthem],
  ];
  const bad = typer.result?.ok === false;

  return (
    <Stage bg={UI_ASSETS.typingPractice} variant="practice">
      <div className="relative h-full">
        <HudCell slot={1} cover label={t.progress}>{progress}%</HudCell>
        <HudCell slot={2} cover label={t.typingSpeed}>{Math.round(stats.speed)}</HudCell>
        <HudCell slot={3} cover label={t.accuracy}>{Math.round(stats.accuracy)}%</HudCell>
        <HudCell slot={4}>{elapsed}</HudCell>
        <div className="progress-track" aria-hidden>
          <div className="progress-fill" style={{ width: `${progress}%` }} />
        </div>
        {/* 연습 고르기: 왼쪽 세로 목록 */}
        <nav className="side-list" aria-label={t.practice} style={{ left: '0.9%', top: '17.6%', width: '13.6%', height: '32.4%' }}>
          {lessons.map(([key, label], i) => (
            <button key={key} aria-pressed={lesson === key} onClick={() => (lesson === key ? clear() : setLesson(key))}
              className={`game-btn compact mode-tab ${lesson === key ? 'primary' : ''} text-[1.75cqh]`}>
              <span className="lesson-icon"><Sprite src={`/sprites/lesson/${i + 1}.webp`} className="max-w-full max-h-full" /></span>
              <span className="fit flex-1">{label}</span>
            </button>
          ))}
        </nav>
        {/* 연습 문장: 두루마리 판 위쪽, 지금 글자의 키 순서: 판 아래쪽 */}
        <div className="absolute left-1/2 top-[34.6%] -translate-x-1/2 -translate-y-1/2 w-[60%] text-center font-bold text-[#4a3a26]"
          style={{ fontSize: `${length > 90 ? 2.1 : length > 45 ? 2.7 : 3.6}cqh`, lineHeight: length > 90 ? 1.36 : 1.5 }}>
          <TypedText text={target} {...typer} />
        </div>
        {!done && (
          <div className="absolute left-1/2 top-[43%] -translate-x-1/2 -translate-y-1/2 z-20"><StrokeChips text={target} {...typer} /></div>
        )}
        <span className="absolute center-box left-[78.4%] top-[43%] -translate-x-1/2 -translate-y-1/2 px-[0.8cqw] h-[4.4cqh] rounded-[1cqh] bg-[#51658a] text-cream font-black text-[2.1cqh] z-20 whitespace-nowrap">
          {stats.typedCount}/{length}
        </span>
        {done && <Confetti />}
        {done && (
          <div className="panel center-box gap-[1cqw] px-[2cqw] py-[0.7cqh] font-black text-[2.8cqh] absolute left-1/2 top-[37.5%] -translate-x-1/2 -translate-y-1/2 z-30 whitespace-nowrap">
            <Sprite src={mascot(stats.accuracy >= 90 ? 'clap' : stats.accuracy >= 70 ? 'good' : 'think')} className="h-[15cqh] w-auto -my-[2cqh]" />
            <span>{t.typingDone}</span>
            <span className="flex">{[0, 1, 2].map((i) => (
              <span key={i} className="star-pop" style={{ animationDelay: `${i * 0.22}s` }}>
                <Sprite src={i < starsForAccuracy(stats.accuracy) ? SPRITE.star : SPRITE.starEmpty} className="w-[4cqh] h-[4cqh] inline-block" />
              </span>
            ))}</span>
            <span className="text-[2.1cqh]">{saveNote}</span>
            <button onClick={clear} className="game-btn compact primary w-[10cqw] text-[2.3cqh]">{t.again}</button>
          </div>
        )}
        {typer.next && (
          <span className={`notice-pill ${bad ? 'notice-bad' : ''} center-box absolute left-1/2 top-[49.4%] -translate-x-1/2 -translate-y-1/2 font-black text-[2.2cqh] z-30 whitespace-nowrap`}>
            <Sprite src={bad ? SPRITE.cross : SPRITE.pencil} className="w-[2.8cqh] h-[2.8cqh]" />
            {bad ? `${t.tryAgainKey}: ${showKey(typer.next)}` : typer.pos === 0 ? `${t.practiceStartHint} · ${t.nextKey}: ${showKey(typer.next)}` : `${t.nextKey}: ${showKey(typer.next)}`}
          </span>
        )}
        <VirtualKeyboard nextChar={typer.next} showHands={showHands} showLetters={showLetters} layout={layout} result={typer.result} />
      </div>
    </Stage>
  );
}
