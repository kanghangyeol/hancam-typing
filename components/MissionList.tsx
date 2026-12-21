"use client";
import { useEffect, useState } from 'react';
import { useLang } from './LanguageProvider';
import { Sprite } from './Sprite';
import type { MissionKey } from '@/lib/policy';

export type MissionState = { key: MissionKey; goal: number; progress: number; completed: boolean };

const ICON: Record<MissionKey, string> = { play_3_games: 'pad', combo_10: 'flame', correct_30: 'scroll', typing_1: 'keys' };

export function missionLabel(t: ReturnType<typeof useLang>['t'], key: MissionKey): string {
  return {
    play_3_games: t.missionPlay3, combo_10: t.missionCombo10,
    correct_30: t.missionCorrect30, typing_1: t.missionTyping1,
  }[key];
}

export function useMissions() {
  const [missions, setMissions] = useState<MissionState[]>([]);
  useEffect(() => {
    fetch('/api/missions')
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { missions?: MissionState[] } | null) => { if (d?.missions) setMissions(d.missions); })
      .catch(() => {});
  }, []);
  return missions;
}

export function MissionList({ missions }: { missions: MissionState[] }) {
  const { t } = useLang();
  if (!missions.length) return null;
  return (
    <div className="panel w-full px-[1.2cqw] py-[0.8cqh] flex flex-col gap-[0.8cqh]">
      <div className="center-box font-black text-[2.4cqh]">{t.mission}</div>
      <div className="grid grid-cols-2 gap-[0.6cqw]">
        {missions.map((m) => (
          <div key={m.key} className={`rounded-[1.2cqh] px-[1cqw] py-[0.8cqh] font-bold ${m.completed ? 'bg-green-200' : 'bg-white/70'}`}>
            <div className="flex items-center justify-between gap-[0.6cqw] text-[2.1cqh]" style={{ lineHeight: 'var(--lh)' }}>
              <Sprite src={`/sprites/icon/${ICON[m.key]}.webp`} className="w-[3.4cqh] h-[3.4cqh] object-contain shrink-0" />
              <span className="fit flex-1">{missionLabel(t, m.key)}</span>
              <span className="shrink-0">{m.completed ? t.missionDone : `${m.progress}/${m.goal}`}</span>
            </div>
            <div className="mt-[0.5cqh] h-[1.1cqh] rounded-full bg-black/15 overflow-hidden">
              <div className="h-full bg-orange-400 transition-all"
                style={{ width: `${Math.min(100, (m.progress / m.goal) * 100)}%` }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
