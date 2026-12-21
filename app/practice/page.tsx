"use client";
import { useEffect, useMemo, useRef, useState } from 'react';
import { Stage } from '@/components/Stage';
import { useLang } from '@/components/LanguageProvider';
import { VirtualKeyboard } from '@/components/VirtualKeyboard';
import { UI_ASSETS } from '@/lib/games';
import { ANTHEMS, TYPING_MODES, TYPING_TEXTS, graphemes, typingStats, type TypingMode } from '@/lib/typing';
import { starsForAccuracy } from '@/lib/policy';
import { SPRITE, Sprite } from '@/components/Sprite';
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
      playSound('done');
      setSaveNote(res?.ok ? t.recordSaved : res?.status === 401 ? t.recordNotSaved : t.errServer);
    }
  };

  const modeLabels: Record<TypingMode, string> = {
    position: t.position, word: t.word, short: t.shortText, long: t.longText, anthem: t.anthem,
  };

  return (
    <Stage bg={UI_ASSETS.typingPractice} variant="practice">
      <div className="relative h-full">
        {/* 배경 상단 HUD 슬롯 실제 수치: 코인 자리=타수, 트로피 자리=정확도, 시계 자리=시간 */}
        <span className="hud-slot text-[2.9cqh]" style={{ left: '22.5%' }}>{targetChars.length ? Math.round((typedChars.length / targetChars.length) * 100) : 0}%</span>
        <span className="hud-slot text-[2.9cqh]" style={{ left: '42%' }}>{stats.speed}</span>
        <span className="hud-slot text-[2.9cqh]" style={{ left: '67%' }}>{stats.accuracy}%</span>
        <span className="hud-slot text-[2.9cqh]" style={{ left: '86.5%' }}>{elapsed}{t.seconds}</span>
        {/* 배경 진행 막대 위에 실제 진행률을 그립니다 */}
        <div className="progress-track" aria-hidden>
          <div className="progress-fill" style={{ width: `${targetChars.length ? Math.round((typedChars.length / targetChars.length) * 100) : 0}%` }} />
        </div>
        <span className="absolute left-[1.2%] bottom-[1%] z-20 pointer-events-none">
          <Sprite src={SPRITE.logo} className="w-[9cqw] max-h-[5cqh]" />
        </span>
        {/* 모드 버튼: 진행 막대 자리 위 */}
        <div className="absolute left-1/2 top-[16.2%] -translate-x-1/2 -translate-y-1/2 flex flex-wrap justify-center gap-[0.7cqw] z-20 w-[86%]">
          {TYPING_MODES.map((m) => (
            <button key={m} onClick={() => reset(m)}
              className={`game-btn compact w-[14.8cqw] ${mode === m ? 'primary' : ''} text-[2.35cqh] leading-tight`}>
              {modeLabels[m]}
            </button>
          ))}
          {mode === 'anthem' && ANTHEMS.map((a) => (
            <button key={a.key} onClick={() => reset(undefined, a.key)}
              className={`game-btn compact w-[14.8cqw] ${anthemKey === a.key ? 'primary' : ''} text-[2.35cqh] leading-tight`}>
              {a.key === 'cambodia' ? t.cambodiaAnthem : t.koreaAnthem}
            </button>
          ))}
        </div>
        {/* 연습 문장: 배경 두루마리 패널 슬롯 안 */}
        <div className={`absolute left-1/2 top-[33%] -translate-x-1/2 -translate-y-1/2 w-[62%] center-box font-bold leading-[1.4] text-[#4a3a26] ${mode === 'long' ? 'text-[2.5cqh]' : 'text-[3.3cqh]'}`}>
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
          className="panel slot-input center-box absolute left-1/2 top-[40.5%] -translate-x-1/2 -translate-y-1/2 w-[50%] h-[7.2cqh] py-0 text-[2.8cqh] font-bold z-20" />
        <span className="notice-pill center-box absolute left-[73.5%] top-[40.5%] -translate-x-1/2 -translate-y-1/2 font-black text-[2.4cqh] z-20">
          {typedChars.length}/{targetChars.length}
        </span>
        {done && (
          <div className="panel center-box gap-[1cqw] px-[2cqw] py-[0.7cqh] font-black text-[2.8cqh] absolute left-1/2 top-[35%] -translate-x-1/2 -translate-y-1/2 z-30 whitespace-nowrap">
            <span>🎉 {t.typingDone}</span>
            <span>{[0, 1, 2].map((i) => (
              <span key={i} className="star-pop" style={{ animationDelay: `${i * 0.22}s` }}>
                <Sprite src={i < starsForAccuracy(stats.accuracy) ? SPRITE.star : SPRITE.starEmpty} fallback={i < starsForAccuracy(stats.accuracy) ? '⭐' : '☆'} className="w-[4cqh] h-[4cqh] inline-block" />
              </span>
            ))}</span>
            <span className="text-[2.1cqh]">{saveNote}</span>
            <button onClick={() => reset()} className="game-btn compact primary w-[10cqw] text-[2.3cqh]">{t.again}</button>
          </div>
        )}
        {showHands && nextChar && (
          <span className="notice-pill center-box absolute left-1/2 top-[48.6%] -translate-x-1/2 -translate-y-1/2 font-black text-[2.1cqh] z-30 whitespace-nowrap">
            {`${t.nextKey}: ${nextChar === ' ' ? 'SPACE' : nextChar.toUpperCase()} · ${t.pressFinger}`}
          </span>
        )}
        {/* UI 키보드(스프라이트 키캡+손)를 배경 키보드 자리에 얹습니다 */}
        <div className="absolute left-1/2 top-[49.8%] -translate-x-1/2 z-10">
          <VirtualKeyboard nextChar={nextChar} showHands={showHands} />
        </div>
      </div>
    </Stage>
  );
}
