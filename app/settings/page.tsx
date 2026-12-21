"use client";
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Stage } from '@/components/Stage';
import { useLang } from '@/components/LanguageProvider';
import { logoutAndGo } from '@/components/AuthWatcher';
import { LANGS } from '@/lib/i18n';
import { UI_ASSETS } from '@/lib/games';
import { SPRITE, Sprite } from '@/components/Sprite';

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

  const Row = ({ label, y, children }: { label: string; y: number; children: React.ReactNode }) => (
    <>
      <span className="absolute font-black text-[#5a4632] text-[2.8cqh] whitespace-nowrap"
        style={{ left: '31%', top: `${y}%`, transform: 'translate(-50%,-50%)' }}>{label}</span>
      <span className="absolute flex gap-[0.6cqw] items-center"
        style={{ left: '64%', top: `${y}%`, transform: 'translate(-50%,-50%)' }}>{children}</span>
    </>
  );
  return (
    <Stage bg={UI_ASSETS.settings}>
      <div className="relative h-full">
        <h2 className="absolute left-1/2 top-[9%] -translate-x-1/2 -translate-y-1/2 center-box font-black text-white title-shadow text-[4.4cqh] whitespace-nowrap">{t.settings}</h2>
        <Row label={t.language} y={30}>
          {LANGS.map((l) => (
            <button key={l.code} onClick={() => setLang(l.code)}
              className={`game-btn compact w-[10cqw] ${lang === l.code ? 'primary' : ''} text-[2.2cqh]`}>{l.label}</button>
          ))}
        </Row>
        <Row label={t.sound} y={42}>
          <button onClick={() => { const v = !sound; setSound(v); localStorage.setItem('hancam-sound', v ? '1' : '0'); }}
            className={`game-btn compact w-[10cqw] gap-[0.4cqw] ${sound ? 'primary' : ''} text-[2.3cqh]`}><Sprite src={sound ? SPRITE.sound : SPRITE.mute} className="w-[3.2cqh] h-[3.2cqh]" />{sound ? t.on : t.off}</button>
        </Row>
        <Row label={t.fontSize} y={54}>
          {[{ label: t.fontSmall, value: 0.9 }, { label: t.fontNormal, value: 1 }, { label: t.fontBig, value: 1.15 }].map((o) => (
            <button key={o.value} onClick={() => applyFont(o.value)}
              className={`game-btn compact w-[10cqw] ${fontScale === o.value ? 'primary' : ''} text-[2.2cqh]`}>{o.label}</button>
          ))}
        </Row>
        <Row label={t.showHands} y={66}>
          <button onClick={() => { const v = !hands; setHands(v); localStorage.setItem('hancam-hands', v ? '1' : '0'); }}
            className={`game-btn compact w-[10cqw] ${hands ? 'primary' : ''} text-[2.3cqh]`}>{hands ? t.on : t.off}</button>
        </Row>
        <button onClick={() => logoutAndGo(router)}
          className="slot-btn text-[#5a4632] text-[2.7cqh]"
          style={{ left: '50%', top: '78%', width: '34%', height: '9%' }}>{t.logout}</button>
      </div>
    </Stage>
  );
}
