"use client";
import { useMemo, useState } from 'react';
import { Stage } from '@/components/Stage';
import { useLang } from '@/components/LanguageProvider';
import { UI_ASSETS, WORDS } from '@/lib/games';

const ROWS = ['1234567890', 'qwertyuiop', 'asdfghjkl', 'zxcvbnm'];

export default function PracticePage() {
  const { lang, t } = useLang();
  const sentence = useMemo(() => WORDS.slice(0, 6).map((w) => w[lang]).join(' '), [lang]);
  const [typed, setTyped] = useState('');
  const nextChar = sentence[typed.length]?.toLowerCase();
  const correctCount = [...typed].filter((c, i) => c === sentence[i]).length;
  const accuracy = typed.length ? Math.round((correctCount / typed.length) * 100) : 100;

  return (
    <Stage bg={UI_ASSETS.typingPractice}>
      <div className="h-full flex flex-col items-center justify-center gap-3 px-[12%]">
        <h2 className="center-box title-shadow text-white font-black text-[clamp(22px,3.4vw,40px)]">{t.practice}</h2>
        <div className="panel center-box w-full px-6 py-4 text-[clamp(20px,3vw,34px)] font-bold">
          {[...sentence].map((c, i) => (
            <span key={i} className={i < typed.length ? (typed[i] === c ? 'text-green-600' : 'text-red-500') : i === typed.length ? 'bg-yellow-300' : ''}>{c}</span>
          ))}
        </div>
        <input autoFocus value={typed} onChange={(e) => setTyped(e.target.value.slice(0, sentence.length))}
          placeholder={t.typeWord} className="panel center-box w-full py-2 text-xl font-bold outline-none" />
        <div className="center-box text-white font-bold title-shadow">{accuracy}% · {typed.length}/{sentence.length}</div>
        <div className="flex flex-col items-center gap-1">
          {ROWS.map((row, r) => (
            <div key={row} className="flex gap-1" style={{ marginLeft: r * 14 }}>
              {[...row].map((k) => (
                <span key={k} className={`center-box w-9 h-9 rounded-md border-2 font-bold ${k === nextChar ? 'bg-yellow-300 border-orange-600 scale-110' : 'bg-white/85 border-gray-500'}`}>{k.toUpperCase()}</span>
              ))}
            </div>
          ))}
          <div className={`center-box w-72 h-9 rounded-md border-2 font-bold ${nextChar === ' ' ? 'bg-yellow-300 border-orange-600' : 'bg-white/85 border-gray-500'}`}>SPACE</div>
          <div className="text-2xl" aria-hidden>🖐️&nbsp;&nbsp;&nbsp;&nbsp;🖐️</div>
        </div>
      </div>
    </Stage>
  );
}
