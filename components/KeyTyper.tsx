"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { graphemes, keystrokes } from '@/lib/typing';
import { keyMatches } from './VirtualKeyboard';

export type KeyResult = { code: string; ok: boolean; n: number };

/**
 * 누른 키의 '자리'로 맞고 틀림을 가립니다. 컴퓨터가 영어 입력 상태이거나
 * 한국어·캄보디아어 입력기가 없어도 되고, 틀린 키는 넘어가지 않습니다.
 */
export function useKeyTyper(text: string, { enabled, onDone, onWrong, onRight }: {
  enabled: boolean; onDone?: () => void; onWrong?: (missesOnText: number) => void; onRight?: () => void;
}) {
  const strokes = useMemo(() => keystrokes(text), [text]);
  const [pos, setPos] = useState(0);
  const [errors, setErrors] = useState(0);
  const [missed, setMissed] = useState<number[]>([]);
  const [result, setResult] = useState<KeyResult | null>(null);
  const live = useRef({ pos: 0, errors: 0, n: 0 });
  const cb = useRef({ onDone, onWrong, onRight });
  cb.current = { onDone, onWrong, onRight };

  const reset = useCallback(() => {
    live.current.pos = 0; live.current.errors = 0;
    setPos(0); setErrors(0); setMissed([]); setResult(null);
  }, []);
  useEffect(reset, [text, reset]);

  useEffect(() => {
    if (!enabled) return;
    const down = (e: KeyboardEvent) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      const typing = e.code === 'Space' || /^(Key|Digit|Numpad\d|Minus|Equal|Bracket|Backslash|Semicolon|Quote|Comma|Period|Slash|Backquote|Intl)/.test(e.code) || e.key.length === 1;
      const expected = strokes[live.current.pos];
      if (!typing || expected === undefined) return;
      // 방금 누른 버튼이 스페이스에 다시 눌리지 않게 합니다
      e.preventDefault();
      if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
      const ok = keyMatches(expected, e);
      const s = live.current;
      s.n += 1;
      setResult({ code: e.code, ok, n: s.n });
      if (!ok) {
        s.errors += 1; setErrors(s.errors);
        setMissed((m) => (m.includes(s.pos) ? m : [...m, s.pos]));
        cb.current.onWrong?.(s.errors);
        return;
      }
      s.pos += 1; setPos(s.pos);
      cb.current.onRight?.();
      if (s.pos >= strokes.length) cb.current.onDone?.();
    };
    window.addEventListener('keydown', down);
    return () => window.removeEventListener('keydown', down);
  }, [enabled, strokes]);

  // 맞은 표시는 짧게, 틀린 표시는 알아볼 만큼 길게
  useEffect(() => {
    if (!result) return;
    const id = setTimeout(() => setResult(null), result.ok ? 220 : 700);
    return () => clearTimeout(id);
  }, [result]);

  return { strokes, pos, errors, missed, result, reset, next: strokes[pos] as string | undefined };
}

type TyperView = Pick<ReturnType<typeof useKeyTyper>, 'pos' | 'missed' | 'result'>;

/** 글자마다 맞음(초록)·지금 칠 글자(노랑)·틀림(빨강 흔들림)을 색으로 보여줍니다. */
export function TypedText({ text, pos, missed, result }: TyperView & { text: string }) {
  const parts = useMemo(() => {
    let at = 0;
    return graphemes(text).map((g) => { const from = at; at += keystrokes(g).length; return { g, from, to: at }; });
  }, [text]);
  return (
    <>
      {parts.map(({ g, from, to }, i) => {
        const now = pos >= from && pos < to;
        const bad = now && result?.ok === false;
        const slip = missed.some((m) => m >= from && m < to);
        const cls = pos >= to ? (slip ? 'ty-slip' : 'ty-done') : bad ? 'ty-bad' : now ? 'ty-now' : '';
        return <span key={bad ? `${i}-${result!.n}` : i} className={cls}>{g}</span>;
      })}
    </>
  );
}

export const showKey = (k: string) => (k === ' ' ? 'Space' : /[\u17B6-\u17D3]/.test(k) ? `\u25CC${k}` : k);

/** 지금 글자를 만드는 키를 순서대로 보여줍니다. 예: 학 → ㅎ ㅏ ㄱ */
export function StrokeChips({ text, pos, result }: TyperView & { text: string }) {
  const current = useMemo(() => {
    let at = 0;
    for (const g of graphemes(text)) {
      const keys = keystrokes(g);
      if (pos < at + keys.length) return { keys, from: at };
      at += keys.length;
    }
    return null;
  }, [text, pos]);
  if (!current) return null;
  return (
    <span className="flex items-center justify-center gap-[0.5cqw]">
      {current.keys.map((k, i) => {
        const at = current.from + i;
        const bad = at === pos && result?.ok === false;
        return (
          <span key={bad ? `${at}-${result!.n}` : at}
            className={`chip ${at < pos ? 'chip-done' : bad ? 'chip-bad' : at === pos ? 'chip-now' : ''}`}>{showKey(k)}</span>
        );
      })}
    </span>
  );
}
