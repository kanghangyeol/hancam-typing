"use client";
import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Stage } from '@/components/Stage';
import { useLang } from '@/components/LanguageProvider';
import { AvatarPicker } from '@/components/AvatarPicker';
import { missionLabel, type MissionState } from '@/components/MissionList';
import { logoutAndGo } from '@/components/AuthWatcher';
import { GAME_KEYS, GAMES, UI_ASSETS } from '@/lib/games';
import { findAvatar } from '@/lib/avatars';
import { SPRITE, Sprite, AvatarImage } from '@/components/Sprite';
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
    fetch('/api/me')
      .then((r) => (r.ok ? r.json() : { guest: true }))
      .then((d: MeData) => setData(d))
      .catch(() => setData({ guest: true }));
  }, []);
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

  const missionLabelText = (key: MissionState['key']) => missionLabel(t, key);
  const student = data?.student;
  const typing = data?.typingSummary;
  const games = data?.gameSummary;

  const slotPanel = "absolute center-box flex-col overflow-hidden px-[1.6cqw] py-[1.2cqh] z-20 rounded-[1.2cqh]";
  const slotBg = { backgroundColor: 'rgba(255,243,214,.96)', boxShadow: 'inset 0 0 0 .35cqh rgba(160,116,52,.55)' } as const;
  return (
    <Stage bg={UI_ASSETS.profileRecords}>
      <div className="relative h-full">
        <h2 className="title-pill absolute left-1/2 top-[5.5%] -translate-x-1/2 -translate-y-1/2 center-box font-black text-[3.6cqh] whitespace-nowrap z-30">{t.records}</h2>
        {/* 왼쪽 프로필 카드 슬롯: 아바타 원 / 이름판 / 정보판 / 코인 바 */}
        <span className="absolute center-box z-20 rounded-full overflow-hidden" style={{ left: '20%', top: '33.5%', width: '20.5cqh', height: '20.5cqh', transform: 'translate(-50%,-50%)', backgroundColor: '#8fd3f2' }}>
          {student?.profile_photo_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={student.profile_photo_url} alt="" className="w-full h-full rounded-full object-cover" />
          ) : (
            <AvatarImage id={student?.avatar_id} className="w-[21.5cqh] h-[21.5cqh] max-w-none" />
          )}
        </span>
        <span className="absolute center-box font-black text-[#fff8e1] text-[2.8cqh] whitespace-nowrap overflow-hidden z-20"
          style={{ left: '20%', top: '58%', width: '15%', transform: 'translate(-50%,-50%)', textShadow: '0.28cqh 0.28cqh 0 rgba(0,0,0,.45)' }}>
          {!data ? t.loading : student ? student.name : t.guestName}
        </span>
        <span className="absolute center-box font-black text-[#5a4632] text-[2.5cqh] whitespace-nowrap overflow-hidden z-20"
          style={{ left: '20%', top: '70.5%', width: '16%', transform: 'translate(-50%,-50%)' }}>
          {student ? `${t.level} ${student.level} · ${t.totalGames} ${games?.totalGames ?? 0}` : `${t.level} 1`}
        </span>
        <span className="absolute center-box font-black text-[#fff8e1] text-[2.8cqh] whitespace-nowrap overflow-hidden z-20"
          style={{ left: '21.5%', top: '84.5%', width: '13%', transform: 'translate(-50%,-50%)', textShadow: '0.28cqh 0.28cqh 0 rgba(0,0,0,.45)' }}>
          {student?.coins ?? 0}
        </span>
        {/* 오른쪽 패널 슬롯에 실제 기록을 넣어 배경 그래프·배지와 구분합니다 */}
        <div className={slotPanel} style={{ ...slotBg, left: '45.5%', top: '27%', width: '27%', height: '33cqh', transform: 'translate(-50%,-50%)' }}>
          <div className="center-box font-black text-[2.7cqh] pb-[0.6cqh] gap-[0.5cqw]"><Sprite src={SPRITE.star} className="w-[3.4cqh] h-[3.4cqh]" />{t.practice}</div>
          {!data ? <p className="center-box font-bold text-[2.5cqh]">{t.loading}</p>
            : typing && typing.count > 0 ? (
              <ul className="w-full space-y-[0.7cqh] font-bold text-[2.5cqh]">
                <li className="flex justify-between"><span>{t.practiceCount}</span><span>{typing.count}</span></li>
                <li className="flex justify-between"><span>{t.avgSpeed}</span><span>{typing.avgSpeed}</span></li>
                <li className="flex justify-between"><span>{t.bestSpeed}</span><span>{typing.bestSpeed}</span></li>
                <li className="flex justify-between"><span>{t.avgAccuracy}</span><span>{typing.avgAccuracy}%</span></li>
              </ul>
            ) : <p className="center-box font-bold text-[2.5cqh] leading-snug break-keep">{t.noRecords}</p>}
        </div>
        <div className={slotPanel} style={{ ...slotBg, left: '74%', top: '27%', width: '27%', height: '33cqh', transform: 'translate(-50%,-50%)' }}>
          <div className="center-box font-black text-[2.7cqh] pb-[0.6cqh] gap-[0.5cqw]"><Sprite src={SPRITE.trophy} className="w-[3.4cqh] h-[3.4cqh]" />{t.gameBests}</div>
          {!data ? <p className="center-box font-bold text-[2.5cqh]">{t.loading}</p> : (
            <ul className="w-full space-y-[0.35cqh] font-bold text-[2.2cqh] pr-[0.8cqw]">
              {GAME_KEYS.map((key) => (
                <li key={key} className="flex justify-between gap-[0.6cqw]">
                  <span className="truncate">{GAMES[key].name[lang]}</span>
                  <span className="shrink-0">{games?.bestByGame[key] ?? 0}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className={slotPanel} style={{ ...slotBg, left: '45.5%', top: '56%', width: '27%', height: '19cqh', transform: 'translate(-50%,-50%)' }}>
          <div className="center-box font-black text-[2.6cqh] pb-[0.5cqh] gap-[0.5cqw]"><Sprite src={SPRITE.star} className="w-[3.2cqh] h-[3.2cqh]" />{t.mission}</div>
          {student && data?.missions?.length ? (
            <ul className="w-full space-y-[0.5cqh] font-bold text-[2.2cqh]">
              {data.missions.map((m) => (
                <li key={m.key} className="flex justify-between gap-[0.6cqw]">
                  <span className="truncate">{m.completed ? '✅' : '⬜'} {missionLabelText(m.key)}</span>
                  <span className="shrink-0">{m.completed ? t.missionDone : `${m.progress}/${m.goal}`}</span>
                </li>
              ))}
            </ul>
          ) : <p className="center-box font-bold text-[2.4cqh] leading-snug break-keep">{!data ? t.loading : t.noRecords}</p>}
        </div>
        <div className={slotPanel} style={{ ...slotBg, left: '74%', top: '56%', width: '27%', height: '19cqh', transform: 'translate(-50%,-50%)' }}>
          {student ? (
            <div className="flex flex-col items-center gap-[0.7cqh] w-full">
              <button onClick={() => setShowPicker((v) => !v)} className="game-btn compact w-[16cqw] text-[2.3cqh]">{t.changeAvatar}</button>
              <button onClick={() => fileRef.current?.click()} className="game-btn compact w-[16cqw] text-[2.3cqh]">{t.uploadPhoto}</button>
              <button onClick={() => logoutAndGo(router)} className="game-btn compact w-[16cqw] text-[2.3cqh]">{t.logout}</button>
              <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="hidden"
                onChange={(e) => { const f = e.target.files?.[0]; if (f) void uploadPhoto(f); }} />
            </div>
          ) : (
            <div className="center-box flex-col gap-[0.6cqh]">
              <div className="center-box font-black text-[2.6cqh]">{t.recentRecords}</div>
              <p className="center-box font-bold text-[2.4cqh] leading-snug break-keep">{!data ? t.loading : t.noRecords}</p>
            </div>
          )}
        </div>
        <div className={slotPanel} style={{ ...slotBg, left: '59.8%', top: '79%', width: '56%', height: '20cqh', transform: 'translate(-50%,-50%)' }}>
          {!data ? <p className="center-box font-bold text-[2.6cqh]">{t.loading}</p>
            : student ? (
              (data.recentTyping?.length ?? 0) > 0 ? (
                <>
                  <div className="center-box font-black text-[2.6cqh] pb-[0.5cqh]">{t.recentRecords}</div>
                  <ul className="w-full space-y-[0.4cqh] font-bold text-[2.3cqh]">
                    {data.recentTyping!.slice(0, 3).map((r, i) => (
                      <li key={i} className="flex justify-between">
                        <span>{new Date(r.created_at).toLocaleDateString()}</span>
                        <span>{t.typingSpeed} {r.wpm}</span>
                        <span>{t.accuracy} {r.accuracy}%</span>
                        <span>{r.duration_sec}{t.seconds}</span>
                      </li>
                    ))}
                  </ul>
                </>
              ) : <p className="center-box font-bold text-[2.6cqh]">{message || t.noRecords}</p>
            ) : (
              <div className="center-box flex-col gap-[0.8cqh]">
                <p className="center-box font-black text-[2.5cqh] leading-snug break-keep px-[1cqw]">{t.guestNotice}</p>
                <Link href="/login" className="game-btn primary w-[15cqw] text-[2.5cqh]">{t.loginButton}</Link>
              </div>
            )}
          {student && message && (data.recentTyping?.length ?? 0) > 0 && (
            <p className="center-box font-bold text-[2.2cqh] pt-[0.4cqh]">{message}</p>
          )}
        </div>
        {showPicker && student && (
          <div className="absolute left-1/2 top-[46%] -translate-x-1/2 -translate-y-1/2 w-[62%] z-40">
            <AvatarPicker value={student.avatar_id} unlockedIds={data?.unlockedAvatars ?? []}
              onPick={(id) => void pickAvatar(id)} />
          </div>
        )}
      </div>
    </Stage>
  );
}
