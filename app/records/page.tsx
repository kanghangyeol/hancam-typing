"use client";
import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Stage } from '@/components/Stage';
import { useLang } from '@/components/LanguageProvider';
import { AvatarPicker } from '@/components/AvatarPicker';
import { MissionList } from '@/components/MissionList';
import type { MissionState } from '@/lib/missions';
import { logoutAndGo } from '@/components/AuthWatcher';
import { GAME_KEYS, GAMES, UI_ASSETS } from '@/lib/games';
import { findAvatar } from '@/lib/avatars';
import { Sprite, FramedFace } from '@/components/Sprite';
import { LevelBadge } from '@/components/Effects';
import { recordText } from '@/lib/goals';
import { readMe, rememberMe } from '@/lib/me';
import { call, settleLogout } from '@/lib/net';
import { errorText } from '@/lib/i18n';

type MeData = {
  guest: boolean;
  student?: { name: string; avatar_id: string; level: number; coins: number; profile_photo_url?: string | null };
  unlockedAvatars?: string[];
  missions?: MissionState[];
  typingSummary?: { count: number; avgSpeed: number; bestSpeed: number; avgAccuracy: number };
  recentTyping?: { mode: string; wpm: number; accuracy: number; duration_sec: number; created_at: string }[];
  gameSummary?: { totalGames: number; bestByGame: Record<string, number> };
};

export default function RecordsPage() {
  const { lang, t } = useLang();
  const router = useRouter();
  const [data, setData] = useState<MeData | null>(null);
  const [message, setMessage] = useState('');
  const [showPicker, setShowPicker] = useState(false);
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const load = useCallback(() => {
    settleLogout()
      .then((ok) => (ok ? call('/api/me', {}, { tries: 3 }) : null))
      .then((r) => { if (!r?.ok) throw new Error('api'); return r.json(); })
      .then((d: MeData) => { setData(d); if (d.student) rememberMe({ student: d.student }); })
      // 연결이 안 될 때는 게스트로 바꾸지 않고, 보던 기록이나 기억해 둔 이름을 그대로 둡니다
      .catch(() => { setData((old) => old ?? { guest: !readMe()?.student, student: readMe()?.student as MeData['student'] }); setMessage(t.errGeneric); });
  }, [t]);
  useEffect(load, [load]);

  const pickAvatar = async (avatarId: string) => {
    if (busy) return;
    setBusy(true);
    const avatar = findAvatar(avatarId);
    const res = await fetch('/api/me/avatar', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ avatarId }),
    }).catch(() => null);
    setBusy(false);
    if (res?.ok) {
      setMessage(avatar && avatar.price > 0 && !(data?.unlockedAvatars ?? []).includes(avatarId)
        ? t.unlocked : '');
      load();
      return;
    }
    const body = res ? (await res.json().catch(() => ({}))) as { code?: string } : {};
    setMessage(errorText(t, body.code, res?.status ?? 0));
  };

  const uploadPhoto = async (file: File) => {
    const form = new FormData();
    form.append('photo', file);
    const res = await fetch('/api/me/photo', { method: 'POST', body: form }).catch(() => null);
    if (res?.ok) {
      setMessage(t.photoUploaded);
      load();
      return;
    }
    const body = res ? (await res.json().catch(() => ({}))) as { code?: string } : {};
    setMessage(errorText(t, body.code, res?.status ?? 0));
  };

  const student = data?.student;
  const typing = data?.typingSummary;
  const games = data?.gameSummary;

  const stat = (label: string, value: string | number) => (
    <div className="rounded-[1.2cqh] bg-white/70 px-[0.8cqw] py-[0.7cqh] flex flex-col items-center justify-center font-black text-[#5a4632]">
      <span className="text-[1.9cqh] opacity-80 whitespace-nowrap" style={{ lineHeight: 'var(--lh)' }}>{label}</span>
      <span className="text-[3.2cqh] leading-none tabular-nums">{value}</span>
    </div>
  );
  const small = 'game-btn compact w-full h-[5.4cqh] text-[2cqh]';

  return (
    <Stage bg={UI_ASSETS.profileRecords}>
      <div className="relative h-full">
        {/* 왼쪽 프로필 카드: 그려진 칸(이름 / 레벨 / 코인)에 그대로 얹습니다 */}
        {student && (
          <span className="absolute center-box w-[18.4cqw] h-[18.4cqw] rounded-full bg-[#8fd0f5]" style={{ left: '22.7%', top: '33.4%', transform: 'translate(-50%,-50%)' }}>
            <FramedFace id={student.avatar_id} photo={student.profile_photo_url} size={22.5} level={student.level} />
          </span>
        )}
        <span className="absolute center-box text-cream font-black text-[2.7cqh]" style={{ left: '22.7%', top: '59%', width: '14.5%', transform: 'translate(-50%,-50%)' }}>
          <span className="fit">{student?.name ?? t.guestName}</span>
        </span>
        <span className="absolute center-box font-black text-[#5a4632] text-[2.8cqh] whitespace-nowrap" style={{ left: '22.6%', top: '71%', transform: 'translate(-50%,-50%)' }}>
          <LevelBadge level={student?.level ?? 1} className="w-[7cqh] h-[7cqh] mr-[0.6cqw]" />{t.level} {student?.level ?? 1}
        </span>
        <span className="absolute center-box text-cream font-black text-[2.8cqh]" style={{ left: '24.6%', top: '83.4%', transform: 'translate(-50%,-50%)' }}>
          {student?.coins ?? 0}
        </span>
        {/* 오른쪽 판: 배경의 예시 그래프를 덮고 실제 기록만 보여줍니다 */}
        <div className="absolute left-[36%] top-[9.4%] w-[54.6%] h-[80.4%] rounded-[1.4cqh] bg-[#fee8c7] border-[0.5cqh] border-[#e0a02c] px-[1.4cqw] py-[1.4cqh] flex flex-col gap-[1.2cqh] overflow-auto">
          <h2 className="center-box font-black text-[#5a4632] text-[3.6cqh]">{t.records}</h2>
          {!data || data.guest || !student ? (
            <div className="flex-1 center-box flex-col gap-[2cqh] font-black text-[#5a4632] text-[2.7cqh]">
              {!data ? <span>{t.loading}</span> : (
                <>
                  <Sprite src="/sprites/mascot/empty-records.webp" className="h-[30cqh] w-auto" />
                  <span>{t.guestNotice}</span>
                  <Link href="/login" className="game-btn primary w-[16cqw] h-[7.4cqh] text-[2.8cqh]">{t.loginButton}</Link>
                </>
              )}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-4 gap-[0.5cqw]">
                <button onClick={() => setShowPicker((v) => !v)} className={small}><span className="fit">{t.changeAvatar}</span></button>
                <button onClick={() => fileRef.current?.click()} className={small}><span className="fit">{t.uploadPhoto}</span></button>
                <Link href="/certificate" className={small}><span className="fit">{t.certificate}</span></Link>
                <button onClick={() => logoutAndGo(router)} className={small}><span className="fit">{t.logout}</span></button>
                <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="hidden"
                  onChange={(e) => { const f = e.target.files?.[0]; if (f) void uploadPhoto(f); }} />
              </div>
              {message && <p className="center-box font-bold text-[#8a4b00] text-[2.2cqh]">{message}</p>}
              {showPicker ? (
                <AvatarPicker value={student.avatar_id} unlockedIds={data.unlockedAvatars ?? []} onPick={(id) => void pickAvatar(id)} />
              ) : (
                <>
                  <div className="grid grid-cols-5 gap-[0.5cqw]">
                    {stat(t.totalGames, games?.totalGames ?? 0)}
                    {stat(t.practiceCount, typing?.count ?? 0)}
                    {stat(t.avgSpeed, Math.round(typing?.avgSpeed ?? 0))}
                    {stat(t.bestSpeed, Math.round(typing?.bestSpeed ?? 0))}
                    {stat(t.avgAccuracy, `${Math.round(typing?.avgAccuracy ?? 0)}%`)}
                  </div>
                  <MissionList missions={data.missions ?? []} />
                  <div className="grid grid-cols-2 gap-[0.8cqw] font-bold text-[#5a4632] text-[2.1cqh]" style={{ lineHeight: 'var(--lh)' }}>
                    <div>
                      <div className="font-black text-center pb-[0.6cqh]">{t.gameBests}</div>
                      {GAME_KEYS.map((key) => (
                        <div key={key} className="flex justify-between gap-[0.6cqw] border-b border-[#e6c894] py-[0.3cqh]">
                          <span className="fit">{GAMES[key].name[lang]}</span><span className="tabular-nums">{games?.bestByGame[key] ? recordText(key, games.bestByGame[key], t.seconds) : '-'}</span>
                        </div>
                      ))}
                    </div>
                    <div>
                      <div className="font-black text-center pb-[0.6cqh]">{t.recentRecords}</div>
                      {(data.recentTyping ?? []).slice(0, 7).map((r, i) => (
                        <div key={i} className="flex justify-between gap-[0.6cqw] border-b border-[#e6c894] py-[0.3cqh] tabular-nums">
                          <span>{new Date(r.created_at).toLocaleDateString()}</span>
                          <span>{Math.round(r.wpm)}</span><span>{Math.round(r.accuracy)}%</span><span>{r.duration_sec}{t.seconds}</span>
                        </div>
                      ))}
                      {!data.recentTyping?.length && <p className="text-center py-[2cqh] opacity-80">{t.noRecords}</p>}
                    </div>
                  </div>
                </>
              )}
            </>
          )}
        </div>
      </div>
    </Stage>
  );
}
