"use client";
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Stage } from '@/components/Stage';
import { useLang } from '@/components/LanguageProvider';
import { MissionList, useMissions } from '@/components/MissionList';
import { UI_ASSETS } from '@/lib/games';
import { HudCell } from '@/components/HudFx';
import { Ambient, LevelBadge } from '@/components/Effects';
import { mascot } from '@/components/Frames';
import { FramedFace, Sprite } from '@/components/Sprite';

type Student = { name: string; avatar_id: string; level: number; coins: number; profile_photo_url?: string | null };

/**
 * 홈: 배경 장면(main_menu)의 프로필 카드·메뉴 타일·상단 HUD 슬롯에 그대로 얹습니다.
 * 슬롯 좌표는 장면 이미지를 직접 측정해 맞췄습니다.
 */
export default function HomePage() {
  const { t } = useLang();
  const missions = useMissions();
  const [student, setStudent] = useState<Student | null>(null);
  const [total, setTotal] = useState(0);
  const [showMissions, setShowMissions] = useState(false);

  useEffect(() => {
    fetch('/api/me')
      .then((r) => r.json())
      .then((d: { student?: Student | null; gameSummary?: { bestByGame: Record<string, number> } }) => {
        setStudent(d.student ?? null);
        setTotal(Object.values(d.gameSummary?.bestByGame ?? {}).reduce((a, b) => a + b, 0));
      })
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
      <Ambient clouds={false} butterfly={false} birdTop="18%" />
      <div className="relative h-full">
        {/* 상단 HUD: 로그인하면 내 이름 / 코인 / 총점 / 끝낸 미션. 게스트는 첫 칸이 로그인 버튼 */}
        <HudCell slot={1} cover>{student ? student.name : <Link href="/login" className="underline underline-offset-[0.6cqh]">{t.loginButton}</Link>}</HudCell>
        <HudCell slot={2}>{student?.coins ?? 0}</HudCell>
        <HudCell slot={3}>{total}</HudCell>
        <HudCell slot={4}>{doneMissions}</HudCell>
        {/* 프로필 카드: 고른 캐릭터(또는 사진)를 금색 액자 안에 꽉 채웁니다 */}
        <span className="absolute" style={{ left: '21.35%', top: '44.9%', transform: 'translate(-50%,-50%)' }}>
          <FramedFace id={student?.avatar_id} photo={student?.profile_photo_url} size={16.2} />
        </span>
        <span className="absolute z-10" style={{ left: '26.4%', top: '39%', transform: 'translate(-50%,-50%)' }}><LevelBadge level={student?.level ?? 1} className="w-[8cqh] h-[8cqh]" /></span>
        {([[63.8, student?.name ?? t.guestName, 'text-[#5a4632]'], [70.7, `${t.level} ${student?.level ?? 1}`, 'text-[#5a4632]'], [78.5, student?.coins ?? 0, 'text-cream']] as const).map(([y, text, color]) => (
          <span key={y} className={`absolute center-box font-black text-[2.5cqh] ${color}`}
            style={{ left: '23.2%', top: `${y}%`, transform: 'translate(-50%,-50%)', width: '11.4%' }}><span className="fit">{text}</span></span>
        ))}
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
                <p className="panel center-box gap-[1.4cqw] px-[2cqw] py-[2cqh] font-black text-[2.8cqh]"><Sprite src={mascot('point')} className="h-[20cqh] w-auto" />{t.guestNotice}</p>
              )}
              <button onClick={() => setShowMissions(false)} className="game-btn primary mx-auto mt-[2cqh] w-[14cqw] h-[7cqh] text-[2.6cqh]">{t.back}</button>
            </div>
          </div>
        )}
      </div>
    </Stage>
  );
}
