"use client";
import { useEffect, useMemo, useRef, useState } from 'react';
import { Stage } from '@/components/Stage';
import { useLang } from '@/components/LanguageProvider';
import { VirtualKeyboard } from '@/components/VirtualKeyboard';
import { UI_ASSETS } from '@/lib/games';
import { ANTHEMS, TYPING_MODES, TYPING_TEXTS, graphemes, typingStats, type TypingMode } from '@/lib/typing';
import { starsForAccuracy } from '@/lib/policy';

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
  const nextChar = targetChars[typedChars.length];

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
      setSaveNote(res?.ok ? t.recordSaved : res?.status === 401 ? t.recordNotSaved : t.errServer);
    }
  };

  const modeLabels: Record<TypingMode, string> = {
    position: t.position, word: t.word, short: t.shortText, long: t.longText, anthem: t.anthem,
  };

  return (
    <Stage bg={UI_ASSETS.typingPractice}>
      <div className="h-full flex flex-col items-center justify-center gap-2 px-[7%] overflow-auto py-1">
        <h2 className="center-box title-shadow text-white font-black text-[clamp(20px,3vw,36px)]">{t.practice}</h2>
        <div className="flex flex-wrap justify-center gap-2">
          {TYPING_MODES.map((m) => (
            <button key={m} onClick={() => reset(m)}
              className={`game-btn ${mode === m ? 'primary' : ''} text-[clamp(12px,1.6vw,18px)]`}>
              {modeLabels[m]}
            </button>
          ))}
          {mode === 'anthem' && ANTHEMS.map((a) => (
            <button key={a.key} onClick={() => reset(undefined, a.key)}
              className={`game-btn ${anthemKey === a.key ? 'primary' : ''} text-[clamp(12px,1.6vw,18px)]`}>
              {a.key === 'cambodia' ? t.cambodiaAnthem : t.koreaAnthem}
            </button>
          ))}
        </div>
        <div className="panel center-box w-full px-5 py-3 text-[clamp(17px,2.5vw,30px)] font-bold leading-relaxed">
          {targetChars.map((c, i) => (
            <span key={i} className={
              i < typedChars.length
                ? (typedChars[i] === c ? 'text-green-600' : 'text-red-500 underline')
                : i === typedChars.length ? 'bg-yellow-300 rounded' : ''
            }>{c}</span>
          ))}
        </div>
        <input autoFocus value={typed} onChange={(e) => void onChange(e.target.value)}
          placeholder={t.practiceStartHint}
          className="panel center-box w-full py-2 text-xl font-bold outline-none" />
        <div className="center-box gap-5 text-white font-black title-shadow text-[clamp(13px,1.8vw,20px)]">
          <span>{t.accuracy} {stats.accuracy}%</span>
          <span>{t.typingSpeed} {stats.speed}</span>
          <span>{t.duration} {elapsed}{t.seconds}</span>
          <span>{typedChars.length}/{targetChars.length}</span>
        </div>
        {done && (
          <div className="panel center-box gap-3 px-6 py-2 font-black text-[clamp(16px,2.2vw,26px)]">
            <span>🎉 {t.typingDone}</span>
            <span>{[0, 1, 2].map((i) => (
              <span key={i} className="star-pop" style={{ animationDelay: `${i * 0.22}s` }}>
                {i < starsForAccuracy(stats.accuracy) ? '⭐' : '☆'}
              </span>
            ))}</span>
            <span className="text-[clamp(12px,1.6vw,18px)]">{saveNote}</span>
            <button onClick={() => reset()} className="game-btn primary">{t.again}</button>
          </div>
        )}
        <VirtualKeyboard nextChar={nextChar} showHands={showHands} />
      </div>
    </Stage>
  );
}
