"use client";
import { useEffect, useState } from 'react';
import { useLang } from './LanguageProvider';
import { SPRITE } from './Sprite';
import type { Lang } from '@/lib/i18n';
import { img } from '@/lib/img';

type KeyDef = { code: string; label: string; sub?: Partial<Record<'ko' | 'km', string>>; width?: number; finger?: Finger };
type Finger = 'lp' | 'lr' | 'lm' | 'li' | 'ri' | 'rm' | 'rr' | 'rp' | 'thumb';

const KO_SUB: Record<string, string> = {
  q: 'ㅂ', w: 'ㅈ', e: 'ㄷ', r: 'ㄱ', t: 'ㅅ', y: 'ㅛ', u: 'ㅕ', i: 'ㅑ', o: 'ㅐ', p: 'ㅔ',
  a: 'ㅁ', s: 'ㄴ', d: 'ㅇ', f: 'ㄹ', g: 'ㅎ', h: 'ㅗ', j: 'ㅓ', k: 'ㅏ', l: 'ㅣ',
  z: 'ㅋ', x: 'ㅌ', c: 'ㅊ', v: 'ㅍ', b: 'ㅠ', n: 'ㅜ', m: 'ㅡ',
};
/** 캄보디아어 NiDA 표준 자판(Shift 없이 누를 때). macOS Khmer 자판과 대조해 확인했습니다. */
const KM_SUB: Record<string, string> = {
  q: 'ឆ', w: 'ឹ', e: 'េ', r: 'រ', t: 'ត', y: 'យ', u: 'ុ', i: 'ិ', o: 'ោ', p: 'ផ',
  a: 'ា', s: 'ស', d: 'ដ', f: 'ថ', g: 'ង', h: 'ហ', j: '្', k: 'ក', l: 'ល',
  z: 'ឋ', x: 'ខ', c: 'ច', v: 'វ', b: 'ប', n: 'ន', m: 'ម',
};

/** Shift를 누른 채 치는 글자 → 키. */
const KO_SHIFT: Record<string, string> = { ㅃ: 'q', ㅉ: 'w', ㄸ: 'e', ㄲ: 'r', ㅆ: 't', ㅒ: 'o', ㅖ: 'p' };
const KM_SHIFT: Record<string, string> = {
  ឈ: 'q', '\u17BA': 'w', '\u17C2': 'e', ឬ: 'r', ទ: 't', '\u17BD': 'y', '\u17BC': 'u', '\u17B8': 'i', '\u17C5': 'o', ភ: 'p',
  ឫ: 'a', '\u17C3': 's', ឌ: 'd', ធ: 'f', អ: 'g', '\u17C7': 'h', ញ: 'j', គ: 'k', ឡ: 'l',
  ឍ: 'z', ឃ: 'x', ជ: 'c', '\u17C8': 'v', ព: 'b', ណ: 'n', '\u17C6': 'm',
};

/** 기호·숫자 자리의 캄보디아 글자: [그냥, Shift]. */
const KM_SYMBOL: Record<string, [string, string?]> = {
  Digit1: ['\u17E1'], Digit2: ['\u17E2', '\u17D7'], Digit3: ['\u17E3'], Digit4: ['\u17E4', '\u17DB'], Digit5: ['\u17E5'],
  Digit6: ['\u17E6', '\u17CD'], Digit7: ['\u17E7', '\u17D0'], Digit8: ['\u17E8', '\u17CF'], Digit9: ['\u17E9', '\u17B0'], Digit0: ['\u17E0', '\u17B3'],
  Minus: ['\u17A5', '\u17CC'], Equal: ['\u17B2', '\u17CE'], BracketLeft: ['\u17C0', '\u17BF'], BracketRight: ['\u17AA', '\u17A7'], Backslash: ['\u17AD', '\u17AE'],
  Semicolon: ['\u17BE', '\u17D6'], Quote: ['\u17CB', '\u17C9'], Comma: ['\u17A6', '\u17B1'], Period: ['\u17D4', '\u17D5'], Slash: ['\u17CA', '\u17AF'],
};
const kmSymbol = (ch: string) => Object.entries(KM_SYMBOL).find(([, v]) => v.includes(ch));

function letter(ch: string, finger: Finger): KeyDef {
  return { code: `Key${ch.toUpperCase()}`, label: ch.toUpperCase(), sub: { ko: KO_SUB[ch], km: KM_SUB[ch] }, finger };
}
function digit(ch: string, finger: Finger): KeyDef {
  return { code: `Digit${ch}`, label: ch, finger };
}

/** 실제 키보드 배열: 숫자줄(백스페이스), QWERTY줄(Tab·백슬래시), 홈줄(Caps·Enter), 아래줄(Shift 양쪽), 맨 아래줄(Ctrl·Alt·스페이스) */
const ROWS: { offset: number; keys: KeyDef[] }[] = [
  {
    offset: 0,
    keys: [
      { code: 'Backquote', label: '`', finger: 'lp' },
      digit('1', 'lp'), digit('2', 'lr'), digit('3', 'lm'), digit('4', 'li'), digit('5', 'li'),
      digit('6', 'ri'), digit('7', 'ri'), digit('8', 'rm'), digit('9', 'rr'), digit('0', 'rp'),
      { code: 'Minus', label: '-', finger: 'rp' }, { code: 'Equal', label: '=', finger: 'rp' },
      { code: 'Backspace', label: '⌫', width: 2, finger: 'rp' },
    ],
  },
  {
    offset: 0,
    keys: [
      { code: 'Tab', label: 'Tab', width: 1.5, finger: 'lp' },
      letter('q', 'lp'), letter('w', 'lr'), letter('e', 'lm'), letter('r', 'li'), letter('t', 'li'),
      letter('y', 'ri'), letter('u', 'ri'), letter('i', 'rm'), letter('o', 'rr'), letter('p', 'rp'),
      { code: 'BracketLeft', label: '[', finger: 'rp' }, { code: 'BracketRight', label: ']', finger: 'rp' },
      { code: 'Backslash', label: '\\', width: 1.5, finger: 'rp' },
    ],
  },
  {
    offset: 0,
    keys: [
      { code: 'CapsLock', label: 'Caps Lock', width: 1.75, finger: 'lp' },
      letter('a', 'lp'), letter('s', 'lr'), letter('d', 'lm'), letter('f', 'li'), letter('g', 'li'),
      letter('h', 'ri'), letter('j', 'ri'), letter('k', 'rm'), letter('l', 'rr'),
      { code: 'Semicolon', label: ';', finger: 'rp' },
      { code: 'Quote', label: "'", finger: 'rp' },
      { code: 'Enter', label: 'Enter', width: 2.25, finger: 'rp' },
    ],
  },
  {
    offset: 0,
    keys: [
      { code: 'ShiftLeft', label: 'Shift', width: 2.25, finger: 'lp' },
      letter('z', 'lp'), letter('x', 'lr'), letter('c', 'lm'), letter('v', 'li'), letter('b', 'li'),
      letter('n', 'ri'), letter('m', 'ri'),
      { code: 'Comma', label: ',', finger: 'rm' }, { code: 'Period', label: '.', finger: 'rr' },
      { code: 'Slash', label: '/', finger: 'rp' },
      { code: 'ShiftRight', label: 'Shift', width: 2.75, finger: 'rp' },
    ],
  },
  {
    offset: 0,
    keys: [
      { code: 'ControlLeft', label: 'Ctrl', width: 1.5, finger: 'lp' },
      { code: 'MetaLeft', label: 'Win', width: 1.25, finger: 'lp' },
      { code: 'AltLeft', label: 'Alt', width: 1.25, finger: 'li' },
      { code: 'Space', label: 'Space', width: 5.75, finger: 'thumb' },
      { code: 'AltRight', label: 'Alt', width: 1.25, finger: 'ri' },
      { code: 'MetaRight', label: 'Win', width: 1.25, finger: 'rp' },
      { code: 'ContextMenu', label: 'Menu', width: 1.25, finger: 'rp' },
      { code: 'ControlRight', label: 'Ctrl', width: 1.5, finger: 'rp' },
    ],
  },
];

const ALL_KEYS = ROWS.flatMap((r) => r.keys);

/** 다음 글자 → 키 코드. 한글 자모/캄보디아 문자도 병기 라벨로 찾습니다. */
export function codeForChar(ch: string | undefined): string | null {
  if (!ch) return null;
  if (ch === ' ') return 'Space';
  const lower = ch.toLowerCase();
  const byLabel = ALL_KEYS.find((k) => k.label.toLowerCase() === lower);
  if (byLabel) return byLabel.code;
  const bySub = ALL_KEYS.find((k) => k.sub?.ko === ch || k.sub?.km === ch);
  if (bySub) return bySub.code;
  const symbol = kmSymbol(ch);
  if (symbol) return symbol[0];
  const shifted = KO_SHIFT[ch] ?? KM_SHIFT[ch];
  return shifted ? `Key${shifted.toUpperCase()}` : null;
}

/** 누른 키가 이 글자의 자리인지. 입력기 상태와 상관없이 자리와 Shift로 판정합니다. */
export function keyMatches(ch: string, e: KeyboardEvent): boolean {
  if (e.key === ch) return true;
  if (e.code !== codeForChar(ch)) return false;
  if (needsShift(ch)) return e.shiftKey;
  return !e.shiftKey || /[ㄱ-ㅣ ]/.test(ch);
}

function needsShift(ch: string | undefined): boolean {
  return Boolean(ch && (KO_SHIFT[ch] || KM_SHIFT[ch] || kmSymbol(ch)?.[1][1] === ch || /[A-Z]/.test(ch)));
}

/** 손가락별 눌림 포즈: 다음 키의 손가락이 실제로 굽혀진 이미지로 교체됩니다. */
const FINGER_POSE: Record<Finger, { side: 'left' | 'right'; src: string }> = {
  lp: { side: 'left', src: SPRITE.handLeftPinky },
  lr: { side: 'left', src: SPRITE.handLeftRing },
  lm: { side: 'left', src: SPRITE.handLeftMiddle },
  li: { side: 'left', src: SPRITE.handLeftIndex },
  ri: { side: 'right', src: SPRITE.handRightIndex },
  rm: { side: 'right', src: SPRITE.handRightMiddle },
  rr: { side: 'right', src: SPRITE.handRightRing },
  rp: { side: 'right', src: SPRITE.handRightPinky },
  thumb: { side: 'right', src: SPRITE.handRightThumb },
};

/**
 * 반투명 양손 스프라이트: 다음 키(또는 지금 누른 키)의 손가락 포즈로 교체해
 * 손가락이 굽혀지게 하고, 반대 손은 기본 포즈를 유지합니다.
 * 포즈 자산이 아직 없으면 기본 손 이미지로 폴백합니다.
 */
function SpriteHands({ active, pressedFinger }: { active: Finger | null; pressedFinger: Finger | null }) {
  const [poseFailed, setPoseFailed] = useState(false);
  const [baseFailed, setBaseFailed] = useState(false);
  if (baseFailed) return null;
  const finger = pressedFinger ?? active;
  const pose = finger ? FINGER_POSE[finger] : null;
  const hand = (side: 'left' | 'right') => {
    const isActive = pose?.side === side;
    const base = side === 'left' ? SPRITE.handLeft : SPRITE.handRight;
    const src = isActive && pose && !poseFailed ? pose.src : base;
    const dip = pressedFinger && isActive ? 0.8 : 0;
    // 손은 키보드 아래쪽 바깥에 두고 손가락 끝만 스페이스 줄에 걸치게 해, 글자를 가리지 않습니다.
    return (
      <div className="absolute bottom-[-10.6cqh] w-[8.4cqw] pointer-events-none z-20"
        style={{
          [side]: '12cqw',
          transform: `translateY(${dip}cqh)`,
          opacity: isActive ? 0.95 : 0.55,
        } as React.CSSProperties}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img key={src} src={img(src)} alt="" aria-hidden draggable={false}
          onError={() => (src === base ? setBaseFailed(true) : setPoseFailed(true))}
          className="w-full h-auto" />
      </div>
    );
  };
  return <>{hand('left')}{hand('right')}</>;
}

export function VirtualKeyboard({ nextChar, showHands = true, showLetters = true, layout, result }: {
  nextChar?: string; showHands?: boolean; showLetters?: boolean; layout?: Lang; result?: { code: string; ok: boolean } | null;
}) {
  const ui = useLang();
  const lang = layout ?? ui.lang;
  const [pressed, setPressed] = useState<string | null>(null);
  const nextCode = codeForChar(nextChar);
  const nextKey = ALL_KEYS.find((k) => k.code === nextCode);
  const nextShift = needsShift(nextChar);
  const activeFinger = nextKey?.finger ?? null;

  useEffect(() => {
    const down = (e: KeyboardEvent) => setPressed(e.code);
    const up = () => setPressed(null);
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, []);

  const pressedKey = ALL_KEYS.find((k) => k.code === pressed);
  const pressedFinger = pressedKey?.finger ?? null;
  return (
    <div className="kb-board select-none" aria-hidden>
      {ROWS.map((row, r) => (
        <div key={r} className="kb-row">
          {row.keys.map((k) => {
            const sub = lang === 'en' ? undefined : k.sub?.[lang] ?? (lang === 'km' ? KM_SYMBOL[k.code]?.[0] : undefined);
            // 받침 글자(្)와 모음은 점선 동그라미에 붙여야 글자가 제대로 보입니다.
            const shownSub = sub && lang === 'km' && /[\u17B6-\u17D3]/.test(sub) ? `\u25CC${sub}` : sub;
            return (
              <span key={k.code}
                className={`kb-key ${k.label.length > 1 ? 'wide' : ''} ${k.code === nextCode || (nextShift && k.code === (nextKey?.finger?.startsWith('l') ? 'ShiftRight' : 'ShiftLeft')) ? 'next' : ''} ${k.code === result?.code ? (result.ok ? 'key-ok' : 'key-bad') : k.code === pressed ? 'pressed' : ''}`}
                style={{ flexGrow: k.width ?? 1 }}>
                {(showLetters || k.label.length > 1) && <span>{k.label}</span>}
                {showLetters && shownSub && <span className="sub">{shownSub}</span>}
                {(k.code === 'KeyF' || k.code === 'KeyJ') && (
                  <span className="absolute left-1/2 -translate-x-1/2 bottom-[.35cqh] w-[34%] h-[0.4cqh] rounded bg-[#24344d]" />
                )}
              </span>
            );
          })}
        </div>
      ))}
      {showHands && <SpriteHands active={activeFinger} pressedFinger={pressedFinger} />}
    </div>
  );
}
