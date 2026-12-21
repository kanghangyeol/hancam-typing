"use client";
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useLang } from './LanguageProvider';
import { LANGS } from '@/lib/i18n';
import { SPRITE, Sprite } from './Sprite';
import { ACT, Frames } from './Frames';
import { OfflineNotice } from './Effects';
import { img } from '@/lib/img';

const FLAG: Record<string, string> = { km: SPRITE.flagKm, ko: SPRITE.flagKo, en: SPRITE.flagEn };
/** 자주 오가는 장면은 미리 받아 화면 전환 때 빈 배경이 보이지 않게 합니다. */
const PRELOAD_SCENES = ['/ui/main_menu.webp', '/ui/game_selection.webp', '/ui/typing_practice.webp', '/ui/victory.webp'];

/** 16:9 스테이지: 배경 장면과 폰트가 준비된 뒤에만 화면을 드러냅니다. */
/** 들어온 화면마다 왼쪽 위에서 한 단계 앞으로 돌아갑니다. 첫 화면과 홈에는 없습니다. */
function backTarget(path: string): string | null {
  if (path === '/' || path === '/home') return null;
  if (path.startsWith('/games/')) return '/games';
  return path === '/login' || path === '/signup' || path === '/team' ? '/' : '/home';
}

export function Stage({ bg, children, showTopBar = true, variant = 'scene', onBack }: {
  bg: string; children: React.ReactNode; showTopBar?: boolean;
  variant?: 'scene' | 'practice' | 'game' | 'pin';
  /** 화면을 옮기지 않고 안에서 되돌아갈 때 */
  onBack?: () => void;
}) {
  const { lang, setLang, t } = useLang();
  const back = backTarget(usePathname());
  const [ready, setReady] = useState(false);
  const [veilGone, setVeilGone] = useState(false);
  const bgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    let alive = true;
    const el = bgRef.current;
    const bgReady = !el || el.complete
      ? Promise.resolve()
      : new Promise<void>((resolve) => {
          el.addEventListener('load', () => resolve(), { once: true });
          el.addEventListener('error', () => resolve(), { once: true });
        });
    const fontReady = document.fonts?.ready ?? Promise.resolve();
    // 오래 걸리면 로딩 화면에 갇히지 않게 최대 2.5초 뒤에는 보여줍니다.
    const timeout = new Promise<void>((resolve) => setTimeout(resolve, 2500));
    void Promise.race([Promise.all([bgReady, fontReady]), timeout]).then(() => {
      if (alive) setReady(true);
    });
    // 다음 화면 그림은 지금 화면을 다 받은 뒤에 받아, 느린 인터넷에서 서로 막지 않게 합니다
    let idle = 0;
    const later = () => {
      idle = window.setTimeout(() => PRELOAD_SCENES.forEach((src) => { const i = new Image(); i.src = img(src); }), 600);
    };
    if (document.readyState === 'complete') void bgReady.then(() => { if (alive) later(); });
    else window.addEventListener('load', later, { once: true });
    return () => { alive = false; window.clearTimeout(idle); window.removeEventListener('load', later); };
  }, [bg]);

  useEffect(() => {
    if (!ready) return;
    const id = window.setTimeout(() => setVeilGone(true), 220);
    return () => window.clearTimeout(id);
  }, [ready]);

  return (
    <div className="stage-wrap">
      <div className="stage" data-bg={variant}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img ref={bgRef} className="stage-bg" src={img(bg)} alt="" decoding="async" fetchPriority="high" />
        <div className="stage-ui" style={{ visibility: ready ? 'visible' : 'hidden' }}>
          <div className="absolute inset-0 page-in">{children}</div>
          {onBack ? (
            <button onClick={onBack} className="back-btn" aria-label={t.back} title={t.back}><Sprite src={SPRITE.back} className="w-full h-full" /></button>
          ) : back && (
            <Link href={back} className="back-btn" aria-label={t.back} title={t.back}><Sprite src={SPRITE.back} className="w-full h-full" /></Link>
          )}
          {showTopBar && (
            <>
              <nav className="corner-nav left">
                <Link href="/?out=1" className="corner-btn" aria-label={t.home}><Sprite src={SPRITE.home} className="w-[3.4cqh] h-[3.4cqh]" /></Link>
                <Link href="/settings" className="corner-btn" aria-label={t.settings}><Sprite src={SPRITE.gear} className="w-[3.4cqh] h-[3.4cqh]" /></Link>
              </nav>
              <div className="corner-nav right">
                {LANGS.map((l) => (
                  <button key={l.code} aria-pressed={lang === l.code} aria-label={l.label} title={l.label}
                    onClick={() => setLang(l.code)} className="corner-btn">
                    <Sprite src={FLAG[l.code]} className="w-[4cqh] h-[3cqh]" />
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
        <OfflineNotice />
        <div className="stage-frame" aria-hidden />
        {!veilGone && (
          <div className={`loading-veil ${ready ? 'done' : ''}`} aria-hidden>
            <Frames srcs={ACT.load} ms={130} className="h-[18cqh]" />
          </div>
        )}
      </div>
    </div>
  );
}
