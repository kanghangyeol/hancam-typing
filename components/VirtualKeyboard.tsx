"use client";
import { useEffect, useState } from 'react';
import { useLang } from './LanguageProvider';
import { SPRITE } from './Sprite';

type KeyDef = { code: string; label: string; sub?: Partial<Record<'ko' | 'km', string>>; width?: number; finger?: Finger };
type Finger = 'lp' | 'lr' | 'lm' | 'li' | 'ri' | 'rm' | 'rr' | 'rp' | 'thumb';

const KO_SUB: Record<string, string> = {
  q: 'ㅂ', w: 'ㅈ', e: 'ㄷ', r: 'ㄱ', t: 'ㅅ', y: 'ㅛ', u: 'ㅕ', i: 'ㅑ', o: 'ㅐ', p: 'ㅔ',
  a: 'ㅁ', s: 'ㄴ', d: 'ㅇ', f: 'ㄹ', g: 'ㅎ', h: 'ㅗ', j: 'ㅓ', k: 'ㅏ', l: 'ㅣ',
  z: 'ㅋ', x: 'ㅌ', c: 'ㅊ', v: 'ㅍ', b: 'ㅠ', n: 'ㅜ', m: 'ㅡ',
};
const KM_SUB: Record<string, string> = {
  q: 'ឆ', w: 'ឹ', e: 'េ', r: 'រ', t: 'ត', y: 'យ', u: 'ុ', i: 'ិ', o: 'ឪ', p: 'ផ',
  a: 'ា', s: 'ស', d: 'ដ', f: 'ថ', g: 'ង', h: 'ហ', j: '្ញ', k: 'ក', l: 'ល',
  z: 'ឋ', x: 'ខ', c: 'គ', v: 'វ', b: 'ប', n: 'ន', m: 'ម',
};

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
      { code: 'Enter', label: 'Enter ↵', width: 2.25, finger: 'rp' },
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
      { code: 'Space', label: 'SPACE', width: 5.75, finger: 'thumb' },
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
  return bySub?.code ?? null;
}

/** 양손 실루엣: 손가락 5개를 캡슐로 그리고 눌러야 할 손가락 하나만 강조합니다(색깔표 없음). */
function Hand({ side, active }: { side: 'left' | 'right'; active: Finger | null }) {
  const fingers: { id: Finger; h: number }[] = side === 'left'
    ? [{ id: 'lp', h: 34 }, { id: 'lr', h: 48 }, { id: 'lm', h: 54 }, { id: 'li', h: 46 }]
    : [{ id: 'ri', h: 46 }, { id: 'rm', h: 54 }, { id: 'rr', h: 48 }, { id: 'rp', h: 34 }];
  const thumbActive = active === 'thumb';
  return (
    <svg viewBox="0 0 100 92" className="w-[12.5cqh]" aria-hidden>
      {fingers.map((f, i) => (
        <rect key={f.id} x={8 + i * 19} y={58 - f.h} width="15" height={f.h + 14} rx="7.5"
          fill={active === f.id ? '#f59e0b' : 'rgba(255,255,255,.55)'}
          stroke={active === f.id ? '#b45309' : 'rgba(38,63,85,.6)'} strokeWidth="2" />
      ))}
      <rect x={side === 'left' ? 76 : 2} y="44" width="14" height="34" rx="7"
        transform={`rotate(${side === 'left' ? -28 : 28} ${side === 'left' ? 83 : 9} 61)`}
        fill={thumbActive ? '#f59e0b' : 'rgba(255,255,255,.55)'}
        stroke={thumbActive ? '#b45309' : 'rgba(38,63,85,.6)'} strokeWidth="2" />
      <rect x="6" y="56" width="82" height="32" rx="14"
        fill="rgba(255,255,255,.45)" stroke="rgba(38,63,85,.6)" strokeWidth="2" />
    </svg>
  );
}

const FINGER_X: Record<Finger, number> = { lp: -26, lr: -14, lm: -4, li: 8, ri: -8, rm: 4, rr: 14, rp: 26, thumb: 0 };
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
    const shift = isActive && finger ? FINGER_X[finger] : 0;
    const dip = pressedFinger && pose?.side === side ? 7 : 0;
    return (
      <div className="absolute bottom-[-16%] w-[21%] pointer-events-none transition-transform duration-300 z-20"
        style={{
          [side]: '13%',
          transform: `translate(${shift}px, ${dip}px)`,
          opacity: isActive ? 0.95 : 0.62,
        } as React.CSSProperties}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img key={src} src={src} alt="" aria-hidden draggable={false}
          onError={() => (src === base ? setBaseFailed(true) : setPoseFailed(true))}
          className="w-full h-auto" />
      </div>
    );
  };
  return <>{hand('left')}{hand('right')}</>;
}

export function VirtualKeyboard({ nextChar, showHands = true }: { nextChar?: string; showHands?: boolean }) {
  const { lang, t } = useLang();
  const [pressed, setPressed] = useState<string | null>(null);
  const nextCode = codeForChar(nextChar);
  const nextKey = ALL_KEYS.find((k) => k.code === nextCode);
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
  const unitW = '3.9cqw';
  const unitH = '5.1cqh';
  return (
    <div className="flex flex-col items-center gap-[0.7cqh] select-none shrink-0">
      <div className="panel p-[0.8cqh] relative">
        {showHands && <SpriteHands active={activeFinger} pressedFinger={pressedFinger} />}
        {ROWS.map((row, r) => (
          <div key={r} className="flex gap-[0.35cqw] mb-[0.55cqh] last:mb-0" style={{ marginLeft: `calc(${unitW} * ${row.offset})` }}>
            {row.keys.map((k) => {
              const isNext = k.code === nextCode;
              const isPressed = k.code === pressed;
              const sub = lang === 'en' ? undefined : k.sub?.[lang];
              return (
                <span key={k.code}
                  className={`relative center-box flex-col rounded-md border-2 font-bold leading-none transition-transform ${
                    isPressed ? 'border-orange-700 translate-y-[2px] text-white'
                      : isNext ? 'border-orange-600 scale-110 z-10 shadow-[inset_0_0_0_999px_rgba(253,224,71,.55)]'
                        : 'border-gray-500'}`}
                   style={{
                    width: `calc(${unitW} * ${k.width ?? 1} + ${((k.width ?? 1) - 1) * 0.35}cqw)`, height: unitH, fontSize: '2cqh',
                    backgroundColor: isPressed ? '#3d4a6b' : '#dfe3ee',
                    backgroundImage: `url('${isPressed ? SPRITE.keycapDark : SPRITE.keycap}')`,
                    backgroundSize: '100% 100%', backgroundRepeat: 'no-repeat',
                  }}>
                  <span className={`keycap-label ${k.label.length > 4 ? 'text-[.58em] whitespace-nowrap' : 'text-[.82em]'}`}>{k.label}</span>
                  {sub && <span className="keycap-sub text-[.85em] leading-[1.2] opacity-70">{sub}</span>}
                  {(k.code === 'KeyF' || k.code === 'KeyJ') && (
                    <span className="absolute bottom-[3px] w-[38%] h-[3px] rounded bg-gray-700" aria-hidden />
                  )}
                </span>
              );
            })}
          </div>
        ))}
      </div>
      {showHands && (
        <div className="flex items-end justify-center gap-[6%] w-full">
          <Hand side="left" active={activeFinger} />
          <div className="center-box text-white font-bold title-shadow text-[2.2cqh] pb-[0.8cqh]">
            {nextKey ? `${t.nextKey}: ${nextKey.label} · ${t.pressFinger}` : ''}
          </div>
          <Hand side="right" active={activeFinger} />
        </div>
      )}
    </div>
  );
}
