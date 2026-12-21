"use client";
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Stage } from '@/components/Stage';
import { useLang } from '@/components/LanguageProvider';
import { MissionList, useMissions } from '@/components/MissionList';
import { logoutAndGo } from '@/components/AuthWatcher';
import { UI_ASSETS } from '@/lib/games';
import { HudCell } from '@/components/HudFx';
import { AvatarImage } from '@/components/Sprite';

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
    { href: '/practice', label: t.practice, x: 42.7, y: 49.3, labelY: 55.4 },
    { href: '/records', label: t.records, x: 61.7, y: 49.3, labelY: 55.4 },
    { href: '/games', label: t.games, x: 80.2, y: 49.3, labelY: 55.4 },
    { href: '/ranking', label: t.ranking, x: 42.7, y: 72, labelY: 78 },
    { label: t.mission, x: 61.7, y: 72, labelY: 78, onClick: () => setShowMissions((v) => !v) },
    { href: '/settings', label: t.settings, x: 80.2, y: 72, labelY: 78 },
  ];

  return (
    <Stage bg={UI_ASSETS.mainMenu} variant="game">
      <div className="relative h-full">
        {/* 상단 HUD: 첫 칸은 인사말, 코인 / 레벨 / 완료한 미션 */}
        <HudCell slot={1} cover>{t.hello}</HudCell>
        <HudCell slot={2}>{student?.coins ?? 0}</HudCell>
        <HudCell slot={3}>{t.level} {student?.level ?? 1}</HudCell>
        <HudCell slot={4}>{doneMissions}</HudCell>
        {/* 프로필 카드: 원형 아바타 자리 */}
        <span className="absolute center-box" style={{ left: '21.4%', top: '45%', transform: 'translate(-50%,-50%)' }}>
          {student?.profile_photo_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={student.profile_photo_url} alt="" className="w-[15.4cqh] h-[15.4cqh] rounded-full object-cover" />
          ) : (
            <AvatarImage id={student?.avatar_id} className="w-[15.4cqh] h-[15.4cqh]" />
          )}
        </span>
        {/* 이름 칸(왕관 줄) / 레벨 칸(별 줄): 아이콘 오른쪽 영역 안에만 글자를 넣습니다 */}
        <span className="absolute center-box font-black text-[#5a4632] text-[2.6cqh] whitespace-nowrap overflow-hidden"
          style={{ left: '23.2%', top: '63.7%', transform: 'translate(-50%,-50%)', width: '11.5%' }}>
          {student ? student.name : t.guestName}
        </span>
        <span className="absolute center-box font-black text-[#5a4632] text-[2.4cqh] whitespace-nowrap overflow-hidden"
          style={{ left: '23.2%', top: '70.7%', transform: 'translate(-50%,-50%)', width: '11.5%' }}>
          {student ? `${t.level} ${student.level}` : t.level + ' 1'}
        </span>
        {/* 코인 칸: 로그인 학생은 코인 수·로그아웃, 게스트는 로그인 안내를 패널 안 어두운 칸에 배치 */}
        {student ? (
          <button onClick={() => logoutAndGo(router)}
            className="slot-btn text-[#fff8e1] text-[2.5cqh] whitespace-nowrap"
            style={{ left: '23.4%', top: '78.6%', width: '11.4%', height: '6%', textShadow: '0.28cqh 0.28cqh 0 rgba(0,0,0,.45)' }}>
            {t.logout}
          </button>
        ) : (
          <Link href="/login"
            className="slot-btn text-[#fff8e1] text-[2.5cqh] whitespace-nowrap"
            style={{ left: '23.4%', top: '78.6%', width: '11.4%', height: '6%', textShadow: '0.28cqh 0.28cqh 0 rgba(0,0,0,.45)' }}>
            {t.loginButton}
          </Link>
        )}
        {tiles.map((tile) => (
          <span key={tile.label}>
            {tile.href ? (
              <Link href={tile.href} className="slot-btn" aria-label={tile.label}
                style={{ left: `${tile.x}%`, top: `${tile.y}%`, width: '17.6%', height: '21%' }} />
            ) : (
              <button onClick={tile.onClick} className="slot-btn" aria-label={tile.label}
                style={{ left: `${tile.x}%`, top: `${tile.y}%`, width: '17.6%', height: '21%' }} />
            )}
            <span className="absolute center-box font-black text-[#fff8e1] text-[2.8cqh] whitespace-nowrap pointer-events-none"
              style={{ left: `${tile.x}%`, top: `${tile.labelY}%`, transform: 'translate(-50%,-50%)', textShadow: '0.28cqh 0.28cqh 0 rgba(0,0,0,.55)' }}>
              {tile.label}
            </span>
          </span>
        ))}
        {showMissions && (
          <div role="dialog" aria-label={t.mission} onClick={() => setShowMissions(false)}
            className="absolute inset-0 z-50 bg-black/45 flex items-center justify-center">
            <div className="w-[58%]" onClick={(e) => e.stopPropagation()}>
              {missions.length ? <MissionList missions={missions} /> : (
                <p className="panel center-box px-[2cqw] py-[3cqh] font-black text-[2.8cqh]">{t.guestNotice}</p>
              )}
              <button onClick={() => setShowMissions(false)} className="game-btn primary mx-auto mt-[2cqh] w-[14cqw] h-[7cqh] text-[2.6cqh]">{t.back}</button>
            </div>
          </div>
        )}
      </div>
    </Stage>
  );
}
