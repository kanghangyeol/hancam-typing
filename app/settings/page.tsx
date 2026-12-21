"use client";
import { useState } from 'react';
import { Stage } from '@/components/Stage';
import { useLang } from '@/components/LanguageProvider';
import { LANGS } from '@/lib/i18n';
import { UI_ASSETS } from '@/lib/games';

export default function SettingsPage() {
  const { lang, setLang, t } = useLang();
  const [sound, setSound] = useState(true);
  const [hands, setHands] = useState(true);
  const Row = ({ label, children }: { label: string; children: React.ReactNode }) => (
    <div className="flex items-center justify-between gap-4 py-2 font-bold text-[clamp(16px,2.2vw,24px)]">
      <span>{label}</span>{children}
    </div>
  );
  return (
    <Stage bg={UI_ASSETS.settings}>
      <div className="h-full flex flex-col items-center justify-center gap-3 px-[26%]">
        <h2 className="center-box title-shadow text-white font-black text-[clamp(22px,3.4vw,40px)]">{t.settings}</h2>
        <div className="panel w-full p-5">
          <Row label={t.language}>
            <span className="flex gap-2">
              {LANGS.map((l) => (
                <button key={l.code} onClick={() => setLang(l.code)}
                  className={`game-btn ${lang === l.code ? 'primary' : ''}`}>{l.label}</button>
              ))}
            </span>
          </Row>
          <Row label={t.sound}>
            <button onClick={() => setSound(!sound)} className={`game-btn ${sound ? 'primary' : ''}`}>{sound ? 'ON' : 'OFF'}</button>
          </Row>
          <Row label={t.showHands}>
            <button onClick={() => setHands(!hands)} className={`game-btn ${hands ? 'primary' : ''}`}>{hands ? 'ON' : 'OFF'}</button>
          </Row>
        </div>
      </div>
    </Stage>
  );
}
