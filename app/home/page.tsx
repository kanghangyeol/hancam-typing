"use client";
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Stage } from '@/components/Stage';
import { useLang } from '@/components/LanguageProvider';
import { MissionList, useMissions } from '@/components/MissionList';
import { logoutAndGo } from '@/components/AuthWatcher';
import { UI_ASSETS } from '@/lib/games';
import { SPRITE, Sprite, AvatarImage } from '@/components/Sprite';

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
    { href: '/practice', label: t.practice, icon: SPRITE.keycap, fallback: '⌨️' },
    { href: '/games', label: t.games, icon: SPRITE.soccer, fallback: '🎮' },
    { href: '/ranking', label: t.ranking, icon: SPRITE.trophy, fallback: '🏆' },
    { href: '/records', label: t.records, icon: SPRITE.crown, fallback: '📈' },
    { href: '/settings', label: t.settings, icon: SPRITE.gear, fallback: '⚙️' },
  ];
  return (
    <Stage bg={UI_ASSETS.mainMenu}>
      <div className="h-full flex flex-col items-center [justify-content:safe_center] gap-[2.2cqh] px-[12%] overflow-hidden py-[1cqh]">
        <div className="panel center-box flex-wrap gap-x-4 gap-y-1 px-6 py-2 font-black text-[2.6cqh] max-w-full">
          {student ? (
            <>
              {student.profile_photo_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={student.profile_photo_url} alt="" className="w-9 h-9 rounded-full object-cover" />
              ) : (
                <AvatarImage id={student.avatar_id} className="w-11 h-11 text-3xl" />
              )}
              <span>{t.hello}, {student.name}</span>
              <span>{t.level} {student.level}</span>
              <span className="flex items-center gap-1"><Sprite src={SPRITE.coin} fallback="🪙" className="w-6 h-6" />{student.coins}</span>
            </>
          ) : (
            <span>👤 {t.guestNotice}</span>
          )}
          <button onClick={() => logoutAndGo(router)} className="game-btn text-[clamp(12px,1.5vw,17px)]">
            {t.logout}
          </button>
        </div>
        {!guest && student && <MissionList missions={missions} />}
        <div className="flex flex-wrap justify-center gap-[1.6cqw] w-full">
          {menus.map((m) => (
            <Link key={m.href} href={m.href} className="game-btn flex-col gap-[0.6cqh] w-[31%] min-h-[17cqh] py-[1.6cqh] text-[3cqh]">
              <Sprite src={m.icon} fallback={m.fallback} className="w-[clamp(36px,5vw,64px)] h-[clamp(36px,5vw,64px)]" />{m.label}
            </Link>
          ))}
        </div>
      </div>
    </Stage>
  );
}
