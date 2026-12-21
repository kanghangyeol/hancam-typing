"use client";
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Stage } from '@/components/Stage';
import { useLang } from '@/components/LanguageProvider';
import { MissionList, useMissions } from '@/components/MissionList';
import { logoutAndGo } from '@/components/AuthWatcher';
import { UI_ASSETS } from '@/lib/games';
import { avatarEmoji } from '@/lib/avatars';

type Student = { name: string; avatar_id: string; level: number; coins: number; profile_photo_url?: string | null };

export default function HomePage() {
  const { t } = useLang();
  const router = useRouter();
  const missions = useMissions();
  const [student, setStudent] = useState<Student | null>(null);
  const [guest, setGuest] = useState(false);

  useEffect(() => {
    setGuest(localStorage.getItem('hancam-guest') === '1');
    fetch('/api/auth/me')
      .then((r) => r.json())
      .then((d: { student?: Student | null }) => setStudent(d.student ?? null))
      .catch(() => {});
  }, []);

  const menus = [
    { href: '/practice', label: t.practice, icon: '⌨️' },
    { href: '/games', label: t.games, icon: '🎮' },
    { href: '/ranking', label: t.ranking, icon: '🏆' },
    { href: '/records', label: t.records, icon: '📈' },
    { href: '/settings', label: t.settings, icon: '⚙️' },
  ];
  return (
    <Stage bg={UI_ASSETS.mainMenu}>
      <div className="h-full flex flex-col items-center [justify-content:safe_center] gap-[2.2%] px-[14%] overflow-auto py-2">
        <div className="panel center-box gap-4 px-6 py-2 font-black text-[clamp(14px,1.9vw,22px)]">
          {student ? (
            <>
              {student.profile_photo_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={student.profile_photo_url} alt="" className="w-9 h-9 rounded-full object-cover" />
              ) : (
                <span className="text-3xl">{avatarEmoji(student.avatar_id)}</span>
              )}
              <span>{t.hello}, {student.name}</span>
              <span>{t.level} {student.level}</span>
              <span>🪙 {student.coins}</span>
            </>
          ) : (
            <span>👤 {t.guestNotice}</span>
          )}
          <button onClick={() => logoutAndGo(router)} className="game-btn text-[clamp(12px,1.5vw,17px)]">
            {t.logout}
          </button>
        </div>
        {!guest && student && <MissionList missions={missions} />}
        <div className="grid grid-cols-3 gap-4 w-full">
          {menus.map((m) => (
            <Link key={m.href} href={m.href} className="game-btn flex-col gap-1 py-[7%] text-[clamp(16px,2.2vw,28px)]">
              <span className="text-[clamp(24px,3.4vw,44px)]">{m.icon}</span>{m.label}
            </Link>
          ))}
        </div>
      </div>
    </Stage>
  );
}
