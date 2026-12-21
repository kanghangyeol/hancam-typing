"use client";
import Link from 'next/link';
import { useLang } from './LanguageProvider';
import { LANGS } from '@/lib/i18n';
import { SPRITE, Sprite } from './Sprite';

/** 16:9 스테이지: 배경 장면 이미지 위에 글자와 버튼을 얹는 공통 구조 */
export function Stage({ bg, children, showTopBar = true, variant = 'scene', hideLogin = false }: {
  bg: string; children: React.ReactNode; showTopBar?: boolean;
  /** scene: 배경 패널을 어둡게 눌러 분위기만, practice: 배경 키보드·손을 흐리게 제거, game: 플레이 장면은 밝게 */
  variant?: 'scene' | 'practice' | 'game' | 'pin';
  hideLogin?: boolean;
}) {
  const { lang, setLang, t } = useLang();
  return (
    <div className="stage-wrap">
      <div className="stage" data-bg={variant}>
        {/* 배경 이미지는 public/ui/ 에 넣습니다. 없으면 하늘색 배경만 보입니다. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="stage-bg" src={bg} alt="" />
        <div className="stage-ui">
          {showTopBar && (
            <div className={variant === 'game' || variant === 'practice'
              ? 'absolute bottom-[0.8cqh] left-[1%] right-[1%] z-30 flex items-center justify-between pointer-events-none [&>*]:pointer-events-auto'
              : 'relative z-30 flex items-center justify-between px-[1.2%] py-[0.8cqh] shrink-0'}>
              <div className="topbar-pill">
                <Link href="/home" className="game-btn compact text-[2.4cqh]" aria-label={t.home}><Sprite src={SPRITE.home} fallback="🏠" className="w-[3.4cqh] h-[3.4cqh]" /></Link>
                <Link href="/settings" className="game-btn compact text-[2.4cqh]" aria-label={t.settings}><Sprite src={SPRITE.gear} fallback="⚙️" className="w-[3.4cqh] h-[3.4cqh]" /></Link>
              </div>
              <div className="topbar-pill">
                {LANGS.map((l) => (
                  <button key={l.code} aria-pressed={lang === l.code} onClick={() => setLang(l.code)}
                    className={`game-btn compact text-[2.2cqh] ${lang === l.code ? 'primary' : ''}`}>{l.label}</button>
                ))}

              </div>
            </div>
          )}
          {showTopBar && !hideLogin && (
            <Link href="/auth" className="game-btn compact primary text-[2.3cqh] absolute right-[1%] top-[0.8cqh] z-40">{t.loginButton}</Link>
          )}
          <div className="flex-1 min-h-0 page-in">{children}</div>
        </div>
      </div>
    </div>
  );
}
