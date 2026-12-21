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
 * 슬롯 좌표는 장면 이미지를 직접 측정해 맞췄습니다.
 */
export default function HomePage() {
  const { t } = useLang();
  const router = useRouter();
  const missions = useMissions();
  const [student, setStudent] = useState<Student | null>(null);
  const [showMissions, setShowMissions] = useState(false);

  useEffect(() => {
    fetch('/api/auth/me')
      .then((r) => r.json())
      .then((d: { student?: Student | null }) => setStudent(d.student ?? null))
      .catch(() => {});
  }, []);

  const doneMissions = missions.filter((m) => m.completed).length;
  // 타일: 아이콘 아래 이름 칸(y)에 라벨을 정확히 배치합니다.
  const tiles: { href?: string; label: string; x: number; y: number; labelY: number; onClick?: () => void }[] = [
    { href: '/practice', label: t.practice, x: 43, y: 48, labelY: 54.3 },
    { href: '/records', label: t.records, x: 61, y: 48, labelY: 54.3 },
    { href: '/games', label: t.games, x: 78.5, y: 48, labelY: 54.3 },
    { href: '/ranking', label: t.ranking, x: 43, y: 69.5, labelY: 76.3 },
    { label: t.mission, x: 61, y: 69.5, labelY: 76.3, onClick: () => setShowMissions((v) => !v) },
    { href: '/settings', label: t.settings, x: 78.5, y: 69.5, labelY: 76.3 },
  ];

  return (
    <Stage bg={UI_ASSETS.mainMenu} variant="game">
      <div className="relative h-full">
        {/* 로고: HUD와 체크무늬 띠 아래 하늘 영역 */}
        <span className="absolute left-1/2 top-[23%] -translate-x-1/2 -translate-y-1/2 z-20 pointer-events-none flex flex-col items-center">
          <Sprite src={SPRITE.logo} className="w-[21cqw] max-h-[9.5cqh]" />
          <Sprite src={SPRITE.lotusOrnament} className="w-[10cqw] max-h-[3cqh] -mt-[0.6cqh]" />
        </span>
        {/* 상단 HUD 슬롯 실제 수치: 하트 칸=하트 수 / 코인 칸 / 트로피 칸=레벨 / 별 칸=완료 미션 */}
        <span className="hud-slot text-[3cqh]" style={{ left: '21.8%', transform: 'translateY(-50%)' }}>3</span>
        <span className="hud-slot text-[3cqh]" style={{ left: '33.6%', transform: 'translateY(-50%)' }}>{student?.coins ?? 0}</span>
        <span className="hud-slot text-[3cqh]" style={{ left: '60.2%', transform: 'translateY(-50%)' }}>{t.level} {student?.level ?? 1}</span>
        <span className="hud-slot text-[3cqh]" style={{ left: '85.2%', transform: 'translateY(-50%)' }}>{doneMissions}</span>
        {/* 프로필 카드: 원형 아바타 자리 */}
        <span className="absolute center-box" style={{ left: '20.8%', top: '44.5%', transform: 'translate(-50%,-50%)' }}>
          {student?.profile_photo_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={student.profile_photo_url} alt="" className="w-[13cqh] h-[13cqh] rounded-full object-cover" />
          ) : (
            <AvatarImage id={student?.avatar_id} className="w-[14.5cqh] h-[14.5cqh]" />
          )}
        </span>
        {/* 이름 칸(왕관 줄) / 레벨 칸(별 줄): 아이콘 오른쪽 영역 안에만 글자를 넣습니다 */}
        <span className="absolute center-box font-black text-[#5a4632] text-[2.6cqh] whitespace-nowrap overflow-hidden"
          style={{ left: '23%', top: '63%', transform: 'translate(-50%,-50%)', width: '11.5%' }}>
          {student ? student.name : t.guestName}
        </span>
        <span className="absolute center-box font-black text-[#5a4632] text-[2.4cqh] whitespace-nowrap overflow-hidden"
          style={{ left: '23%', top: '70%', transform: 'translate(-50%,-50%)', width: '11.5%' }}>
          {student ? `${t.level} ${student.level}` : t.level + ' 1'}
        </span>
        {/* 코인 칸: 로그인 학생은 코인 수·로그아웃, 게스트는 로그인 안내를 패널 안 어두운 칸에 배치 */}
        {student ? (
          <button onClick={() => logoutAndGo(router)}
            className="slot-btn text-[#fff8e1] text-[2.5cqh] whitespace-nowrap"
            style={{ left: '23%', top: '79.5%', width: '12%', height: '6.5%', textShadow: '0.28cqh 0.28cqh 0 rgba(0,0,0,.45)' }}>
            {`${student.coins} · ${t.logout}`}
          </button>
        ) : (
          <Link href="/auth"
            className="slot-btn text-[#fff8e1] text-[2.5cqh] whitespace-nowrap"
            style={{ left: '23%', top: '79.5%', width: '12%', height: '6.5%', textShadow: '0.28cqh 0.28cqh 0 rgba(0,0,0,.45)' }}>
            {t.loginButton}
          </Link>
        )}
        {tiles.map((tile) => (
          <span key={tile.label}>
            {tile.href ? (
              <Link href={tile.href} className="slot-btn" aria-label={tile.label}
                style={{ left: `${tile.x}%`, top: `${tile.y}%`, width: '16.5%', height: '20%' }} />
            ) : (
              <button onClick={tile.onClick} className="slot-btn" aria-label={tile.label}
                style={{ left: `${tile.x}%`, top: `${tile.y}%`, width: '16.5%', height: '20%' }} />
            )}
            <span className="absolute center-box font-black text-[#fff8e1] text-[2.8cqh] whitespace-nowrap pointer-events-none"
              style={{ left: `${tile.x}%`, top: `${tile.labelY}%`, transform: 'translate(-50%,-50%)', textShadow: '0.28cqh 0.28cqh 0 rgba(0,0,0,.55)' }}>
              {tile.label}
            </span>
          </span>
        ))}
        {showMissions && student && (
          <div className="absolute left-1/2 bottom-[9%] -translate-x-1/2 w-[56%] z-30">
            <MissionList missions={missions} />
          </div>
        )}
      </div>
    </Stage>
  );
}
