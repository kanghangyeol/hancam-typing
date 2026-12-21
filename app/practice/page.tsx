"use client";
import { useEffect, useMemo, useRef, useState } from 'react';
import { Stage } from '@/components/Stage';
import { useLang } from '@/components/LanguageProvider';
import { VirtualKeyboard } from '@/components/VirtualKeyboard';
import { UI_ASSETS } from '@/lib/games';
import { ANTHEMS, TYPING_TEXTS, graphemes, nextKeystroke, typingStats, type TypingMode } from '@/lib/typing';
import { starsForAccuracy } from '@/lib/policy';
import { SPRITE, Sprite } from '@/components/Sprite';
import { HudCell } from '@/components/HudFx';
import { playSound } from '@/lib/sound';

export default function PracticePage() {
  const { lang, t } = useLang();
  const [mode, setMode] = useState<TypingMode>('position');
  const [anthemKey, setAnthemKey] = useState<'cambodia' | 'korea'>('cambodia');
  const [typed, setTyped] = useState('');
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [done, setDone] = useState(false);
  const [saveNote, setSaveNote] = useState('');
  const [showHands, setShowHands] = useState(true);
  const savedRef = useRef(false);

  const target = mode === 'anthem'
    ? ANTHEMS.find((a) => a.key === anthemKey)!.text
    : TYPING_TEXTS[mode][lang];
  const targetChars = useMemo(() => graphemes(target), [target]);
  const typedChars = useMemo(() => graphemes(typed), [typed]);
  const stats = typingStats(target, typed, Math.max(elapsed, 1));
  const nextChar = nextKeystroke(target, typed);

  useEffect(() => {
    setShowHands(localStorage.getItem('hancam-hands') !== '0');
  }, []);

  const reset = (nextMode?: TypingMode, nextAnthem?: 'cambodia' | 'korea') => {
    if (nextMode) setMode(nextMode);
    if (nextAnthem) setAnthemKey(nextAnthem);
    setTyped(''); setStartedAt(null); setElapsed(0); setDone(false); setSaveNote('');
    savedRef.current = false;
  };

  useEffect(() => { reset(); /* 언어 전환 시 글 교체 */ // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);

  useEffect(() => {
    if (!startedAt || done) return;
    const id = setInterval(() => setElapsed(Math.floor((Date.now() - startedAt) / 1000)), 500);
    return () => clearInterval(id);
  }, [startedAt, done]);

  const onChange = async (value: string) => {
    if (done) return;
    if (!startedAt && value) setStartedAt(Date.now());
    const limited = graphemes(value).slice(0, targetChars.length).join('');
    setTyped(limited);
    if (graphemes(limited).length >= targetChars.length && !savedRef.current) {
      savedRef.current = true;
      const durationSec = Math.max(1, Math.round((Date.now() - (startedAt ?? Date.now())) / 1000));
      setElapsed(durationSec);
      setDone(true);
      const final = typingStats(target, limited, durationSec);
      const res = await fetch('/api/typing', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode, language: lang, speed: final.speed, accuracy: final.accuracy, durationSec }),
      }).catch(() => null);
      playSound('done');
      setSaveNote(res?.ok ? t.recordSaved : res?.status === 401 ? t.recordNotSaved : t.errServer);
    }
  };

  const progress = targetChars.length ? Math.round((typedChars.length / targetChars.length) * 100) : 0;
  const tabs: { label: string; mode: TypingMode; anthem?: 'cambodia' | 'korea'; on: boolean }[] = [
    { label: t.position, mode: 'position', on: mode === 'position' },
    { label: t.word, mode: 'word', on: mode === 'word' },
    { label: t.shortText, mode: 'short', on: mode === 'short' },
    { label: t.longText, mode: 'long', on: mode === 'long' },
    { label: t.cambodiaAnthem, mode: 'anthem', anthem: 'cambodia', on: mode === 'anthem' && anthemKey === 'cambodia' },
    { label: t.koreaAnthem, mode: 'anthem', anthem: 'korea', on: mode === 'anthem' && anthemKey === 'korea' },
  ];

  return (
    <Stage bg={UI_ASSETS.typingPractice} variant="practice">
      <div className="relative h-full">
        {/* 상단 HUD: 하트·코인 그림은 연습과 상관이 없어 덮고, 이름과 값을 같이 보여줍니다 */}
        <HudCell slot={1} cover label={t.progress}>{progress}%</HudCell>
        <HudCell slot={2} cover label={t.typingSpeed}>{Math.round(stats.speed)}</HudCell>
        <HudCell slot={3} cover label={t.accuracy}>{Math.round(stats.accuracy)}%</HudCell>
        <HudCell slot={4}>{elapsed}</HudCell>
        {/* 배경에 그려진 진행 막대를 덮고 실제 진행률을 그립니다 */}
        <div className="progress-track" aria-hidden>
          <div className="progress-fill" style={{ width: `${progress}%` }} />
        </div>
        {/* 모드 버튼 6개: 체크무늬 띠 위 한 줄 (국가 2곡도 같은 줄에) */}
        <div className="absolute left-1/2 top-[15.4%] -translate-x-1/2 -translate-y-1/2 flex justify-center gap-[0.5cqw] z-20">
          {tabs.map((tab) => (
            <button key={tab.label} aria-pressed={tab.on} onClick={() => reset(tab.mode, tab.anthem)}
              className={`game-btn compact mode-tab w-[13.6cqw] h-[5.4cqh] ${tab.on ? 'primary' : ''} text-[2.1cqh]`}>
              <span className="fit">{tab.label}</span>
            </button>
          ))}
        </div>
        {/* 연습 문장: 배경 두루마리 패널 슬롯 안 */}
        <div className="absolute left-1/2 top-[34.6%] -translate-x-1/2 -translate-y-1/2 w-[60%] text-center font-bold text-[#4a3a26]"
          style={{ fontSize: `calc(${targetChars.length > 90 ? 2.15 : targetChars.length > 45 ? 2.7 : 3.6}cqh * var(--fs, 1))`, lineHeight: targetChars.length > 90 ? 1.36 : 1.5 }}>
          <span>
            {targetChars.map((c, i) => (
              <span key={i} className={
                i < typedChars.length
                  ? (typedChars[i] === c ? 'text-green-700' : 'text-red-600 underline')
                  : i === typedChars.length ? 'bg-yellow-300 rounded' : ''
              }>{c}</span>
            ))}
          </span>
        </div>
        <input autoFocus value={typed} onChange={(e) => void onChange(e.target.value)}
          onPaste={(e) => e.preventDefault()} aria-label={t.practice}
          placeholder={t.practiceStartHint}
          className="type-input absolute left-[46%] top-[42.4%] -translate-x-1/2 -translate-y-1/2 w-[49%] h-[6cqh] text-[2.8cqh] z-20" />
        <span className="absolute center-box left-[75.6%] top-[42.4%] -translate-x-1/2 -translate-y-1/2 w-[9%] h-[6cqh] rounded-[1.2cqh] bg-[#51658a] text-cream font-black text-[2.4cqh] z-20">
          {typedChars.length}/{targetChars.length}
        </span>
        {done && (
          <div className="panel center-box gap-[1cqw] px-[2cqw] py-[0.7cqh] font-black text-[2.8cqh] absolute left-1/2 top-[35%] -translate-x-1/2 -translate-y-1/2 z-30 whitespace-nowrap">
            <span>{t.typingDone}</span>
            <span className="flex">{[0, 1, 2].map((i) => (
              <span key={i} className="star-pop" style={{ animationDelay: `${i * 0.22}s` }}>
                <Sprite src={i < starsForAccuracy(stats.accuracy) ? SPRITE.star : SPRITE.starEmpty} fallback={i < starsForAccuracy(stats.accuracy) ? '⭐' : '☆'} className="w-[4cqh] h-[4cqh] inline-block" />
              </span>
            ))}</span>
            <span className="text-[2.1cqh]">{saveNote}</span>
            <button onClick={() => reset()} className="game-btn compact primary w-[10cqw] text-[2.3cqh]">{t.again}</button>
          </div>
        )}
        {showHands && nextChar && (
          <span className="notice-pill center-box absolute left-1/2 top-[48.9%] -translate-x-1/2 -translate-y-1/2 font-black text-[2.2cqh] z-30 whitespace-nowrap">
            {`${t.nextKey}: ${nextChar === ' ' ? 'SPACE' : /[\u17B6-\u17D3]/.test(nextChar) ? `\u25CC${nextChar}` : nextChar.toUpperCase()} · ${t.pressFinger}`}
          </span>
        )}
        <VirtualKeyboard nextChar={nextChar} showHands={showHands} />
      </div>
    </Stage>
  );
}
