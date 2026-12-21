"use client";
import { Stage } from '@/components/Stage';
import { useLang } from '@/components/LanguageProvider';
import { UI_ASSETS } from '@/lib/games';

export default function RecordsPage() {
  const { t } = useLang();
  return (
    <Stage bg={UI_ASSETS.profileRecords}>
      <div className="h-full flex flex-col items-center justify-center gap-3 px-[22%]">
        <h2 className="center-box title-shadow text-white font-black text-[clamp(22px,3.4vw,40px)]">{t.records}</h2>
        <div className="panel w-full p-5 grid grid-cols-3 gap-4 text-center font-black text-[clamp(16px,2.2vw,26px)]">
          <div>🐵<div>{t.level} 1</div></div>
          <div>🪙<div>{t.coins} 0</div></div>
          <div>🏆<div>{t.score} 0</div></div>
        </div>
        <p className="center-box panel px-4 py-2 font-bold">{t.demoNotice}</p>
      </div>
    </Stage>
  );
}
