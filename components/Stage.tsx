"use client";
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useLang } from './LanguageProvider';
import { LANGS } from '@/lib/i18n';
import { SPRITE, Sprite } from './Sprite';

const FLAG: Record<string, string> = { km: SPRITE.flagKm, ko: SPRITE.flagKo, en: SPRITE.flagEn };
/** 자주 오가는 장면은 미리 받아 화면 전환 때 빈 배경이 보이지 않게 합니다. */
const PRELOAD_SCENES = ['/ui/main_menu.webp', '/ui/game_selection.webp', '/ui/typing_practice.webp', '/ui/victory.webp'];

/** 16:9 스테이지: 배경 장면과 폰트가 준비된 뒤에만 화면을 드러냅니다. */
export function Stage({ bg, children, showTopBar = true, variant = 'scene', hideLogin = false }: {
  bg: string; children: React.ReactNode; showTopBar?: boolean;
  variant?: 'scene' | 'practice' | 'game' | 'pin';
  hideLogin?: boolean;
}) {
  const { lang, setLang, t } = useLang();
  const [ready, setReady] = useState(false);
  const [veilGone, setVeilGone] = useState(false);
  const bgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    let alive = true;
    const img = bgRef.current;
    const bgReady = !img || img.complete
      ? Promise.resolve()
      : new Promise<void>((resolve) => {
          img.addEventListener('load', () => resolve(), { once: true });
          img.addEventListener('error', () => resolve(), { once: true });
        });
    const fontReady = document.fonts?.ready ?? Promise.resolve();
    // 오래 걸리면 로딩 화면에 갇히지 않게 최대 2.5초 뒤에는 보여줍니다.
    const timeout = new Promise<void>((resolve) => setTimeout(resolve, 2500));
    void Promise.race([Promise.all([bgReady, fontReady]), timeout]).then(() => {
      if (alive) setReady(true);
    });
    const idle = window.setTimeout(() => {
      PRELOAD_SCENES.forEach((src) => { const i = new Image(); i.src = src; });
    }, 600);
    return () => { alive = false; window.clearTimeout(idle); };
  }, [bg]);

  useEffect(() => {
    if (!ready) return;
    const id = window.setTimeout(() => setVeilGone(true), 350);
    return () => window.clearTimeout(id);
  }, [ready]);

  const bottomBar = variant === 'game' || variant === 'practice';
  return (
    <div className="stage-wrap">
      <div className="stage" data-bg={variant}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img ref={bgRef} className="stage-bg" src={bg} alt="" decoding="async" fetchPriority="high"
          style={{ opacity: ready ? 1 : 0, transition: 'opacity .25s ease' }} />
        <div className="stage-ui" style={{ visibility: ready ? 'visible' : 'hidden' }}>
          <div className="absolute inset-0 page-in">{children}</div>
          {showTopBar && (
            <div className={`absolute left-[1%] right-[1%] z-40 flex items-center justify-between pointer-events-none [&>*]:pointer-events-auto ${bottomBar ? 'bottom-[1.6cqh]' : 'top-[1.4cqh]'}`}>
              <div className="topbar-pill">
                <Link href="/home" className="game-btn compact w-[4.8cqw] text-[2.4cqh]" aria-label={t.home}><Sprite src={SPRITE.home} className="w-[3.4cqh] h-[3.4cqh]" /></Link>
                <Link href="/settings" className="game-btn compact w-[4.8cqw] text-[2.4cqh]" aria-label={t.settings}><Sprite src={SPRITE.gear} className="w-[3.4cqh] h-[3.4cqh]" /></Link>
              </div>
              <div className="topbar-pill items-center">
                {LANGS.map((l) => (
                  <button key={l.code} aria-pressed={lang === l.code} onClick={() => setLang(l.code)}
                    className={`game-btn compact w-[10.5cqw] text-[2.2cqh] gap-[0.4cqw] ${lang === l.code ? 'primary' : ''}`}>
                    <Sprite src={FLAG[l.code]} className="w-[3.2cqh] h-[2.4cqh]" />{l.label}
                  </button>
                ))}
                {!hideLogin && (
                  <Link href="/auth" className="game-btn compact primary w-[8.5cqw] text-[2.3cqh]">{t.loginButton}</Link>
                )}
              </div>
            </div>
          )}
        </div>
        {!veilGone && (
          <div className={`loading-veil ${ready ? 'done' : ''}`} aria-hidden>
            <Sprite src={SPRITE.logo} className="w-[26cqw] max-h-[16cqh]" />
            <Sprite src={SPRITE.loading} className="veil-spinner w-[7cqh] h-[7cqh]" />
          </div>
        )}
      </div>
    </div>
  );
}
