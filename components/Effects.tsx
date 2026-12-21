"use client";
import { useEffect, useMemo, useState } from 'react';
import { useLang } from './LanguageProvider';
import { Frames } from './Frames';
import { Sprite } from './Sprite';

const PIECES = ['petal', 'red', 'blue', 'yellow', 'star', 'leaf', 'heart'];

/** 잘했을 때 위에서 떨어지는 색종이와 연꽃잎 */
export function Confetti({ count = 26 }: { count?: number }) {
  const bits = useMemo(() => Array.from({ length: count }, (_, i) => ({
    src: `/sprites/fx/${PIECES[i % PIECES.length]}.webp`, x: ((i * 37) % 100) + (i % 3), size: 2.6 + (i % 4) * 0.7,
    delay: (i % 9) * 0.16, time: 2.4 + (i % 5) * 0.35, sway: (i % 2 ? 1 : -1) * (2 + (i % 4)),
  })), [count]);
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-40" aria-hidden>
      {bits.map((b, i) => (
        <span key={i} className="confetti-bit" style={{ left: `${b.x}%`, animationDelay: `${b.delay}s`, animationDuration: `${b.time}s`, ['--sway' as string]: `${b.sway}cqw` }}>
          <Sprite src={b.src} style={{ width: `${b.size}cqh`, height: `${b.size}cqh` }} />
        </span>
      ))}
    </div>
  );
}

const A = (n: string) => `/sprites/ambient/${n}.webp`;
/** 하늘을 천천히 지나가는 구름과 새, 나비 */
export function Ambient({ clouds = true, butterfly = true, birdTop = '23%' }: { clouds?: boolean; butterfly?: boolean; birdTop?: string }) {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden>
      {clouds && <span className="drift" style={{ top: '27%', animationDuration: '95s', animationDelay: '-30s' }}><Sprite src={A('cloud2')} className="h-[7cqh] w-auto max-w-none opacity-90" /></span>}
      {clouds && <span className="drift" style={{ top: '20%', animationDuration: '130s', animationDelay: '-95s' }}><Sprite src={A('cloud3')} className="h-[5cqh] w-auto max-w-none opacity-90" /></span>}
      <span className="drift" style={{ top: birdTop, animationDuration: '21s', animationDelay: '-4s' }}><Frames srcs={[A('bird1'), A('bird2')]} ms={210} className="h-[4.4cqh]" /></span>
      {butterfly && <span className="flutter" style={{ left: '66%', top: '84%' }}><Frames srcs={[A('fly1'), A('fly2')]} ms={170} className="h-[3.6cqh]" /></span>}
    </div>
  );
}

/** 인터넷이 끊기면 알려 줍니다. 점수가 저장되지 않는 이유를 아이들도 알 수 있게 합니다. */
export function OfflineNotice() {
  const { t } = useLang();
  const [off, setOff] = useState(false);
  useEffect(() => {
    const sync = () => setOff(!navigator.onLine);
    sync();
    window.addEventListener('online', sync); window.addEventListener('offline', sync);
    return () => { window.removeEventListener('online', sync); window.removeEventListener('offline', sync); };
  }, []);
  if (!off) return null;
  return (
    <div role="status" className="panel absolute right-[1.4%] bottom-[9%] z-50 center-box gap-[0.8cqw] px-[1cqw] py-[0.8cqh] font-black text-[2.2cqh]">
      <Sprite src="/sprites/mascot/empty-offline.webp" className="h-[10cqh] w-auto" /><span>{t.offline}</span>
    </div>
  );
}

/** 레벨 배지: 씨앗 → 새싹 → 코코넛 → 코끼리 → 연꽃 → 앙코르와트 */
export function LevelBadge({ level, className }: { level: number; className?: string }) {
  const n = [1, 2, 4, 6, 9, 13].filter((v) => level >= v).length || 1;
  return <Sprite src={`/sprites/badge/${n}.webp`} className={className} />;
}
