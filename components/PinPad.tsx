"use client";
import { useEffect } from 'react';

/**
 * PIN 숫자 패드.
 * overlay: pin_entry 배경 장면의 돌 패드 슬롯 위치에 정확히 맞춰 얹습니다.
 * panel: 가입 화면처럼 배경 패드가 없는 곳에서 돌 패널 하나로 보여줍니다.
 */
export function PinPad({ value, onChange, onSubmit, submitLabel, title, variant = 'panel' }: {
  value: string;
  onChange: (v: string) => void;
  onSubmit?: () => void;
  submitLabel: string;
  title?: React.ReactNode;
  variant?: 'overlay' | 'panel';
}) {
  const press = (key: string) => {
    if (key === 'back') onChange(value.slice(0, -1));
    else if (key === 'submit') { if (value.length === 4) onSubmit?.(); }
    else if (value.length < 4) onChange(value + key);
  };

  // 실제 키보드 숫자 입력도 받습니다.
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      // 이름을 쓰는 중에는 PIN이 같이 바뀌지 않게 합니다
      if (e.target instanceof HTMLInputElement) return;
      if (/^\d$/.test(e.key)) press(e.key);
      else if (e.key === 'Backspace') press('back');
      else if (e.key === 'Enter') press('submit');
    };
    window.addEventListener('keydown', down);
    return () => window.removeEventListener('keydown', down);
  });

  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'back', '0', 'submit'];
  const label = (k: string) => (k === 'back' ? '⌫' : k === 'submit' ? '✓' : k);

  if (variant === 'overlay') {
    // 배경 pin_entry.webp(1280x721)의 슬롯 중심 좌표(%)에 맞춘 위치
    const dotX = [41.8, 47.4, 53, 58.6];
    const colX = [38.4, 50.2, 61.9];
    const rowY = [38.6, 51.8, 65.2, 78.8];
    return (
      <div className="absolute inset-0" role="group" aria-label="PIN">
        {dotX.map((x, i) => (
          <span key={i} aria-hidden
            className={`absolute w-[4.6cqh] h-[4.6cqh] rounded-full ${i < value.length ? 'bg-[#6b4a2b]' : ''}`}
            style={{ left: `${x}%`, top: '23.1%', transform: 'translate(-50%,-50%)' }} />
        ))}
        {keys.map((k, i) => (
          <button key={k} type="button" onClick={() => press(k)}
            aria-label={k === 'back' ? 'backspace' : k === 'submit' ? submitLabel : k}
            className={`absolute center-box font-black text-[4.2cqh] leading-none rounded-[1.6cqh] transition
              ${k === 'submit'
                ? (value.length === 4 ? 'bg-[#3d4a6b]/85 text-[#fff8e1] shadow-[0_0.55cqh_0_rgba(0,0,0,.4)]' : 'text-[#8a7a5f]')
                : 'text-[#4a3a26] hover:bg-white/35 active:bg-white/55'}`}
            style={{
              left: `${colX[i % 3]}%`, top: `${rowY[Math.floor(i / 3)]}%`,
              width: '9.6%', height: '10%', transform: 'translate(-50%,-50%)',
            }}>
            {label(k)}
          </button>
        ))}
      </div>
    );
  }

  return (
    <div className="panel px-[1.2cqw] py-[0.8cqh] flex flex-col items-center justify-between gap-[0.8cqh]" role="group" aria-label="PIN">
      {title && <span className="center-box font-black text-[#5a4632] text-[2.3cqh] whitespace-nowrap">{title}</span>}
      <div className="flex gap-[1cqw]" aria-hidden>
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className={`w-[3.4cqh] h-[3.4cqh] rounded-full border-[0.4cqh] border-[#6b4a2b] ${i < value.length ? 'bg-[#3d4a6b]' : 'bg-white/70'}`} />
        ))}
      </div>
      <div className="grid grid-cols-3 gap-x-[0.5cqw] gap-y-[0.8cqh]">
        {keys.map((k) => (
          <button key={k} type="button" onClick={() => press(k)}
            aria-label={k === 'back' ? 'backspace' : k === 'submit' ? submitLabel : k}
            className={`game-btn compact w-[5.8cqw] h-[6.6cqh] text-[2.9cqh] ${k === 'submit' && value.length === 4 ? 'primary' : ''}`}>
            {label(k)}
          </button>
        ))}
      </div>
    </div>
  );
}
