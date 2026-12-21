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
export function Stage({ bg, children, showTopBar = true, variant = 'scene' }: {
  bg: string; children: React.ReactNode; showTopBar?: boolean;
  variant?: 'scene' | 'practice' | 'game' | 'pin';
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
    const id = window.setTimeout(() => setVeilGone(true), 220);
    return () => window.clearTimeout(id);
  }, [ready]);

  return (
    <div className="stage-wrap">
      <div className="stage" data-bg={variant}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img ref={bgRef} className="stage-bg" src={bg} alt="" decoding="async" fetchPriority="high" />
        <div className="stage-ui" style={{ visibility: ready ? 'visible' : 'hidden' }}>
          <div className="absolute inset-0 page-in">{children}</div>
          {showTopBar && (
            <>
              <nav className="corner-nav left">
                <Link href="/home" className="corner-btn" aria-label={t.home}><Sprite src={SPRITE.home} className="w-[3.4cqh] h-[3.4cqh]" /></Link>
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
        <div className="stage-frame" aria-hidden />
        {!veilGone && (
          <div className={`loading-veil ${ready ? 'done' : ''}`} aria-hidden>
            <Sprite src={SPRITE.loading} className="veil-spinner w-[7cqh] h-[7cqh]" />
          </div>
        )}
      </div>
    </div>
  );
}
