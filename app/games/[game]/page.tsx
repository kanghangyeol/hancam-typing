"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useParams } from 'next/navigation';
import { Stage } from '@/components/Stage';
import { useLang } from '@/components/LanguageProvider';
import { GAMES, WORDS, type GameKey } from '@/lib/games';

const DURATION = 60;
const pick = () => WORDS[Math.floor(Math.random() * WORDS.length)];

export default function GamePage() {
  const params = useParams<{ game: string }>();
  const key = (params.game in GAMES ? params.game : 'monkey_coconut') as GameKey;
  const game = GAMES[key];
  const { lang, t } = useLang();
  const [word, setWord] = useState(pick);
  const [input, setInput] = useState('');
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [time, setTime] = useState(DURATION);
  const [playing, setPlaying] = useState(false);
  const [feedback, setFeedback] = useState('');
  const savedRef = useRef(false);

  const choices = useMemo(() => {
    const others = WORDS.filter((w) => w.en !== word.en).sort(() => Math.random() - 0.5).slice(0, 3);
    return [...others, word].sort(() => Math.random() - 0.5);
  }, [word]);

  const finish = useCallback(async () => {
    setPlaying(false);
    if (savedRef.current || score === 0) return;
    savedRef.current = true;
    // 게스트(401)면 조용히 넘어갑니다. 기록은 로그인 학생만 저장됩니다.
    await fetch('/api/scores', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ gameKey: key, language: lang, score, correctCount: correct, maxCombo, durationSec: DURATION }),
    }).catch(() => {});
  }, [key, lang, score, correct, maxCombo]);

  useEffect(() => {
    if (!playing) return;
    if (time <= 0) { void finish(); return; }
    const id = setTimeout(() => setTime((v) => v - 1), 1000);
    return () => clearTimeout(id);
  }, [playing, time, finish]);

  const start = () => {
    setScore(0); setCombo(0); setMaxCombo(0); setCorrect(0);
    setTime(DURATION); setInput(''); setWord(pick()); savedRef.current = false; setPlaying(true);
  };
  const hit = (ok: boolean) => {
    if (ok) {
      const nextCombo = combo + 1;
      setCombo(nextCombo); setMaxCombo((m) => Math.max(m, nextCombo));
      setScore((s) => s + 100 + nextCombo * 10); setCorrect((c) => c + 1);
      setFeedback(`⭐ ${t.correct}`); setWord(pick());
    } else {
      setCombo(0); setFeedback(`💦 ${t.wrong}`);
    }
    setInput('');
  };

  return (
    <Stage bg={game.bg}>
      <div className="h-full flex flex-col items-center justify-between px-[16%] py-[2%]">
        <div className="panel center-box gap-6 px-6 py-2 font-black text-[clamp(16px,2.2vw,26px)]">
          <span>❤️❤️❤️</span><span>{t.score} {score}</span>
          <span>{t.combo} ×{combo}</span><span>⏰ {time}</span>
        </div>
        <div className="flex flex-col items-center gap-3 w-full">
          <div className="center-box title-shadow text-white font-black text-[clamp(22px,3.4vw,40px)]">{game.name[lang]}</div>
          {playing ? (
            <>
              <div className="panel center-box px-8 py-3 text-[clamp(28px,4.4vw,54px)] font-black">
                {game.mode === 'choice' ? word.emoji : word[lang]}
              </div>
              <div className="center-box text-white font-bold title-shadow h-7">{feedback}</div>
              {game.mode === 'choice' ? (
                <div className="grid grid-cols-2 gap-3 w-full">
                  {choices.map((c) => (
                    <button key={c.en} className="game-btn text-[clamp(18px,2.6vw,30px)]"
                      onClick={() => hit(c.en === word.en)}>{c[lang]}</button>
                  ))}
                </div>
              ) : (
                <input autoFocus value={input} onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') hit(input.trim() === word[lang]); }}
                  placeholder={t.typeWord}
                  className="panel center-box w-full py-3 text-[clamp(20px,3vw,34px)] font-bold outline-none" />
              )}
            </>
          ) : (
            <div className="flex flex-col items-center gap-3">
              {time <= 0 && <div className="panel center-box px-8 py-3 font-black text-[clamp(20px,3vw,34px)]">{t.result}: {score}</div>}
              <button onClick={start} className="game-btn primary text-[clamp(20px,3vw,34px)]">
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
