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

/**
 * 홈: 배경 장면(main_menu)의 프로필 카드·메뉴 타일·상단 HUD 슬롯에 그대로 얹습니다.
 * 타일 아이콘은 배경이 이미 갖고 있어 라벨 글자와 클릭 영역만 맞춥니다.
 */
export default function HomePage() {
  const { t } = useLang();
  const router = useRouter();
  const missions = useMissions();
  const [student, setStudent] = useState<Student | null>(null);
  const [guest, setGuest] = useState(false);
  const [showMissions, setShowMissions] = useState(false);

  useEffect(() => {
    setGuest(localStorage.getItem('hancam-guest') === '1');
    fetch('/api/auth/me')
      .then((r) => r.json())
      .then((d: { student?: Student | null }) => setStudent(d.student ?? null))
      .catch(() => {});
  }, []);

  const tiles: { href?: string; label: string; x: number; y: number; onClick?: () => void }[] = [
    { href: '/practice', label: t.practice, x: 43.5, y: 45 },
    { href: '/records', label: t.records, x: 61, y: 45 },
    { href: '/games', label: t.games, x: 78.5, y: 45 },
    { href: '/ranking', label: t.ranking, x: 43.5, y: 70 },
    { label: t.mission, x: 61, y: 70, onClick: () => setShowMissions((v) => !v) },
    { href: '/settings', label: t.settings, x: 78.5, y: 70 },
  ];

  return (
    <Stage bg={UI_ASSETS.mainMenu} variant="game">
      <div className="relative h-full">
        <span className="absolute left-1/2 top-[11.5%] -translate-x-1/2 -translate-y-1/2 z-20 pointer-events-none">
          <Sprite src={SPRITE.logo} fallback={t.title} className="w-[24cqw] max-h-[10cqh] object-contain" />
        </span>
        {student && (
          <>
            <span className="hud-slot text-[3cqh]" style={{ left: '37%' }}>{student.coins}</span>
            <span className="hud-slot text-[3cqh]" style={{ left: '61%' }}>{t.level} {student.level}</span>
          </>
        )}
        <span className="absolute center-box" style={{ left: '20%', top: '45%', transform: 'translate(-50%,-50%)' }}>
          {student?.profile_photo_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={student.profile_photo_url} alt="" className="w-[11cqh] h-[11cqh] rounded-full object-cover" />
          ) : student ? (
            <AvatarImage id={student.avatar_id} className="w-[12cqh] h-[12cqh]" />
          ) : (
            <span className="text-[6cqh]">👤</span>
          )}
        </span>
        <span className="absolute center-box font-black text-[#5a4632] text-[2.7cqh] whitespace-nowrap"
          style={{ left: '21.5%', top: '68%', transform: 'translate(-50%,-50%)', width: '15%' }}>
          {student ? student.name : t.guest}
        </span>
        <span className="absolute center-box font-black text-[#5a4632] text-[2.5cqh] whitespace-nowrap"
          style={{ left: '21.5%', top: '77%', transform: 'translate(-50%,-50%)', width: '15%' }}>
          {student ? `${t.level} ${student.level}` : t.guestNotice}
        </span>
        <button onClick={() => logoutAndGo(router)}
          className="slot-btn text-[#fff8e1] text-[2.6cqh]"
          style={{ left: '20%', top: '86.5%', width: '16%', height: '7%', textShadow: '2px 2px 0 rgba(0,0,0,.45)' }}>
          {student ? `${student.coins} · ${t.logout}` : t.logout}
        </button>
        {tiles.map((tile) => {
          const inner = (
            <span className="absolute left-1/2 center-box font-black text-[#fff8e1] text-[2.9cqh] whitespace-nowrap"
              style={{ top: '72%', transform: 'translate(-50%,-50%)', textShadow: '2px 2px 0 rgba(0,0,0,.5)' }}>
              {tile.label}
            </span>
          );
          const style = { left: `${tile.x}%`, top: `${tile.y}%`, width: '16.5%', height: '21%' } as React.CSSProperties;
          return tile.href ? (
            <Link key={tile.label} href={tile.href} className="slot-btn" style={style} aria-label={tile.label}>{inner}</Link>
          ) : (
            <button key={tile.label} onClick={tile.onClick} className="slot-btn" style={style} aria-label={tile.label}>{inner}</button>
          );
        })}
        {showMissions && !guest && student && (
          <div className="absolute left-1/2 bottom-[9%] -translate-x-1/2 w-[56%] z-30">
            <MissionList missions={missions} />
          </div>
        )}
      </div>
    </Stage>
  );
}
