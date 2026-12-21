"use client";
import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Stage } from '@/components/Stage';
import { useLang } from '@/components/LanguageProvider';
import { AvatarPicker } from '@/components/AvatarPicker';
import { MissionList, type MissionState } from '@/components/MissionList';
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

  const student = data?.student;
  const typing = data?.typingSummary;
  const games = data?.gameSummary;

  return (
    <Stage bg={UI_ASSETS.profileRecords}>
      <div className="h-full flex flex-col items-center gap-2 px-[10%] overflow-auto py-2">
        <h2 className="center-box title-shadow text-white font-black text-[clamp(20px,3vw,36px)]">{t.records}</h2>
        {!data ? (
          <p className="panel center-box px-6 py-3 font-bold">{t.loading}</p>
        ) : data.guest || !student ? (
          <div className="panel center-box flex-col gap-2 px-8 py-5 font-bold">
            <span>👤 {t.guestNotice}</span>
            <span>{t.noRecords}</span>
          </div>
        ) : (
          <>
            <div className="panel w-full p-3 flex items-center justify-between gap-3 font-black text-[clamp(14px,1.9vw,22px)]">
              <span className="flex items-center gap-2">
                {student.profile_photo_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={student.profile_photo_url} alt="" className="w-11 h-11 rounded-full object-cover" />
                ) : (
                  <AvatarImage id={student.avatar_id} className="w-12 h-12 text-4xl" />
                )}
                {student.name}
              </span>
              <span>{t.level} {student.level}</span>
              <span className="flex items-center gap-1"><Sprite src={SPRITE.coin} fallback="🪙" className="w-6 h-6" />{student.coins}</span>
              <span>{t.totalGames} {games?.totalGames ?? 0}</span>
              <button onClick={() => setShowPicker((v) => !v)} className="game-btn">{t.changeAvatar}</button>
              <button onClick={() => fileRef.current?.click()} className="game-btn">{t.uploadPhoto}</button>
              <button onClick={() => logoutAndGo(router)} className="game-btn">{t.logout}</button>
              <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="hidden"
                onChange={(e) => { const f = e.target.files?.[0]; if (f) void uploadPhoto(f); }} />
            </div>
            {message && <p className="panel center-box px-4 py-1 font-bold">{message}</p>}
            {showPicker && (
              <AvatarPicker value={student.avatar_id} unlockedIds={data.unlockedAvatars ?? []}
                onPick={(id) => void pickAvatar(id)} />
            )}
            <MissionList missions={data.missions ?? []} />
            <div className="grid grid-cols-2 gap-2 w-full">
              <div className="panel p-3 font-bold">
                <div className="center-box font-black pb-1">⌨️ {t.practice}</div>
                {typing && typing.count > 0 ? (
                  <ul className="space-y-1 text-[clamp(12px,1.6vw,18px)]">
                    <li>{t.practiceCount}: {typing.count}</li>
                    <li>{t.avgSpeed}: {typing.avgSpeed}</li>
                    <li>{t.bestSpeed}: {typing.bestSpeed}</li>
                    <li>{t.avgAccuracy}: {typing.avgAccuracy}%</li>
                  </ul>
                ) : <p className="center-box">{t.noRecords}</p>}
              </div>
              <div className="panel p-3 font-bold">
                <div className="center-box font-black pb-1 gap-2"><Sprite src={SPRITE.trophy} fallback="🏆" className="w-7 h-7" />{t.gameBests}</div>
                <ul className="space-y-1 text-[clamp(12px,1.6vw,18px)]">
                  {GAME_KEYS.map((key) => (
                    <li key={key} className="flex justify-between">
                      <span>{GAMES[key].name[lang]}</span>
                      <span>{games?.bestByGame[key] ?? 0}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            {(data.recentTyping?.length ?? 0) > 0 && (
              <div className="panel w-full p-3 font-bold">
                <div className="center-box font-black pb-1">{t.recentRecords}</div>
                <ul className="text-[clamp(12px,1.6vw,18px)] space-y-1">
                  {data.recentTyping!.map((r, i) => (
                    <li key={i} className="flex justify-between">
                      <span>{new Date(r.created_at).toLocaleDateString()}</span>
                      <span>{t.typingSpeed} {r.wpm}</span>
                      <span>{t.accuracy} {r.accuracy}%</span>
                      <span>{r.duration_sec}{t.seconds}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </>
        )}
      </div>
    </Stage>
  );
}
