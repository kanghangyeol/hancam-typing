"use client";
import Link from 'next/link';
import { Stage } from '@/components/Stage';
import { useLang } from '@/components/LanguageProvider';
import { UI_ASSETS } from '@/lib/games';

export default function HomePage() {
  const { t } = useLang();
  const menus = [
    { href: '/practice', label: t.practice, icon: '⌨️' },
    { href: '/games', label: t.games, icon: '🎮' },
    { href: '/ranking', label: t.ranking, icon: '🏆' },
    { href: '/records', label: t.records, icon: '📈' },
    { href: '/settings', label: t.settings, icon: '⚙️' },
  ];
  return (
    <Stage bg={UI_ASSETS.mainMenu}>
      <div className="h-full flex flex-col items-center justify-center gap-[3%] px-[18%]">
        <div className="panel center-box px-6 py-2 font-bold">{t.mission}: {t.games} 3 · {t.combo} 10</div>
        <div className="grid grid-cols-3 gap-4 w-full">
          {menus.map((m) => (
            <Link key={m.href} href={m.href} className="game-btn flex-col gap-1 py-[8%] text-[clamp(16px,2.2vw,28px)]">
              <span className="text-[clamp(24px,3.4vw,44px)]">{m.icon}</span>{m.label}
            </Link>
          ))}
        </div>
      </div>
    </Stage>
  );
}
