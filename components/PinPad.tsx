"use client";
import { useEffect } from 'react';

/**
 * PIN 숫자 패드.
 * overlay: pin_entry 배경 장면의 돌 패드 슬롯 위치에 정확히 맞춰 얹습니다.
 * panel: 가입 화면처럼 배경 패드가 없는 곳에서 돌 패널 하나로 보여줍니다.
 */
export function PinPad({ value, onChange, onSubmit, submitLabel, variant = 'panel' }: {
  value: string;
  onChange: (v: string) => void;
  onSubmit?: () => void;
  submitLabel: string;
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
    const dotX = [41, 47.2, 53.5, 59.7];
    const colX = [38, 50, 62];
    const rowY = [34, 49.2, 64.5, 79.8];
    return (
      <div className="absolute inset-0" role="group" aria-label="PIN">
        {dotX.map((x, i) => (
          <span key={i} aria-hidden
            className="absolute center-box font-black text-[#6b4a2b] text-[4.6cqh] leading-none"
            style={{ left: `${x}%`, top: '15.8%', transform: 'translate(-50%,-50%)' }}>
            {i < value.length ? '●' : ''}
          </span>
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
              width: '11.4%', height: '11.6%', transform: 'translate(-50%,-50%)',
            }}>
            {label(k)}
          </button>
        ))}
      </div>
    );
  }

  return (
    <div className="panel px-[1.6cqw] py-[1.2cqh] flex flex-col items-center gap-[0.9cqh]" role="group" aria-label="PIN">
      <div className="flex gap-[1.2cqw]" aria-hidden>
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className={`center-box w-[3.8cqh] h-[3.8cqh] rounded-full border-[3px] font-black text-[2.6cqh] leading-none
            ${i < value.length ? 'bg-[#3d4a6b] border-[#263f55] text-white' : 'bg-white/70 border-[#6b4a2b]'}`}>
            {i < value.length ? '●' : ''}
          </span>
        ))}
      </div>
      <div className="grid grid-cols-3 gap-[0.7cqw]">
        {keys.map((k) => (
          <button key={k} type="button" onClick={() => press(k)}
            aria-label={k === 'back' ? 'backspace' : k === 'submit' ? submitLabel : k}
            className={`game-btn compact w-[6.4cqw] min-h-[4.4cqh] text-[2.5cqh] ${k === 'submit' && value.length === 4 ? 'primary' : ''}`}>
            {label(k)}
          </button>
        ))}
      </div>
    </div>
  );
}
