"use client";
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Stage } from '@/components/Stage';
import { useLang } from '@/components/LanguageProvider';
import { logoutAndGo } from '@/components/AuthWatcher';
import { LANGS } from '@/lib/i18n';
import { UI_ASSETS } from '@/lib/games';

export default function SettingsPage() {
  const { lang, setLang, t } = useLang();
  const router = useRouter();
  const [sound, setSound] = useState(true);
  const [hands, setHands] = useState(true);
  const [fontScale, setFontScale] = useState(1);

  useEffect(() => {
    setSound(localStorage.getItem('hancam-sound') !== '0');
    setHands(localStorage.getItem('hancam-hands') !== '0');
    const scale = Number(localStorage.getItem('hancam-font') ?? '1') || 1;
    setFontScale(scale);
    document.documentElement.style.fontSize = `${scale * 16}px`;
  }, []);

  const applyFont = (scale: number) => {
    setFontScale(scale);
    localStorage.setItem('hancam-font', String(scale));
    document.documentElement.style.fontSize = `${scale * 16}px`;
  };

  const Row = ({ label, children }: { label: string; children: React.ReactNode }) => (
    <div className="flex items-center justify-between gap-4 py-2 font-bold text-[clamp(15px,2vw,23px)]">
      <span>{label}</span>{children}
    </div>
  );
  return (
    <Stage bg={UI_ASSETS.settings}>
      <div className="h-full flex flex-col items-center justify-center gap-[2.2cqh] px-[20%]">
        <h2 className="title-pill center-box font-black text-[4.2cqh] leading-tight">{t.settings}</h2>
        <div className="panel w-full px-[2.2cqw] py-[1.6cqh]">
          <Row label={t.language}>
            <span className="flex gap-2">
              {LANGS.map((l) => (
                <button key={l.code} onClick={() => setLang(l.code)}
                  className={`game-btn ${lang === l.code ? 'primary' : ''}`}>{l.label}</button>
              ))}
            </span>
          </Row>
          <Row label={t.sound}>
            <button onClick={() => { const v = !sound; setSound(v); localStorage.setItem('hancam-sound', v ? '1' : '0'); }}
              className={`game-btn ${sound ? 'primary' : ''}`}>{sound ? t.on : t.off}</button>
          </Row>
          <Row label={t.showHands}>
            <button onClick={() => { const v = !hands; setHands(v); localStorage.setItem('hancam-hands', v ? '1' : '0'); }}
              className={`game-btn ${hands ? 'primary' : ''}`}>{hands ? t.on : t.off}</button>
          </Row>
          <Row label={t.fontSize}>
            <span className="flex gap-2">
              {[{ label: t.fontSmall, value: 0.9 }, { label: t.fontNormal, value: 1 }, { label: t.fontBig, value: 1.15 }].map((o) => (
                <button key={o.value} onClick={() => applyFont(o.value)}
                  className={`game-btn ${fontScale === o.value ? 'primary' : ''}`}>{o.label}</button>
              ))}
            </span>
          </Row>
          <div className="pt-3 center-box">
            <button onClick={() => logoutAndGo(router)} className="game-btn">{t.logout}</button>
          </div>
        </div>
      </div>
    </Stage>
  );
}
