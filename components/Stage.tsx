"use client";
import Link from 'next/link';
import { useLang } from './LanguageProvider';
import { LANGS } from '@/lib/i18n';
import { SPRITE, Sprite } from './Sprite';

/** 16:9 스테이지: 배경 장면 이미지 위에 글자와 버튼을 얹는 공통 구조 */
export function Stage({ bg, children, showTopBar = true }: {
  bg: string; children: React.ReactNode; showTopBar?: boolean;
}) {
  const { lang, setLang, t } = useLang();
  return (
    <div className="stage-wrap">
      <div className="stage">
        {/* 배경 이미지는 public/ui/ 에 넣습니다. 없으면 하늘색 배경만 보입니다. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="stage-bg" src={bg} alt="" />
        <div className="stage-ui">
          {showTopBar && (
            <div className="flex items-center justify-between px-[1.2%] py-[0.8cqh] shrink-0">
              <div className="flex gap-2">
                <Link href="/home" className="game-btn compact text-[2.4cqh]" aria-label={t.home}><Sprite src={SPRITE.home} fallback="🏠" className="w-[3.4cqh] h-[3.4cqh]" /></Link>
                <Link href="/settings" className="game-btn compact text-[2.4cqh]" aria-label={t.settings}><Sprite src={SPRITE.gear} fallback="⚙️" className="w-[3.4cqh] h-[3.4cqh]" /></Link>
              </div>
              <div className="flex gap-2">
                {LANGS.map((l) => (
                  <button key={l.code} aria-pressed={lang === l.code} onClick={() => setLang(l.code)}
                    className={`game-btn compact text-[2.2cqh] ${lang === l.code ? 'primary' : ''}`}>{l.label}</button>
                ))}
              </div>
            </div>
          )}
          <div className="flex-1 min-h-0 page-in">{children}</div>
        </div>
      </div>
    </div>
  );
}
