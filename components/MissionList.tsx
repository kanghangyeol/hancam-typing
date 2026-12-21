"use client";
import { useEffect, useState } from 'react';
import { useLang } from './LanguageProvider';
import type { MissionKey } from '@/lib/policy';

export type MissionState = { key: MissionKey; goal: number; progress: number; completed: boolean };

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
    <div className="panel w-full p-3">
      <div className="center-box font-black pb-2">🎯 {t.mission}</div>
      <div className="grid grid-cols-2 gap-2">
        {missions.map((m) => (
          <div key={m.key} className={`rounded-xl px-3 py-2 font-bold ${m.completed ? 'bg-green-200' : 'bg-white/70'}`}>
            <div className="flex items-center justify-between gap-2 text-[clamp(12px,1.5vw,17px)]">
              <span>{m.completed ? '✅' : '⬜'} {missionLabel(t, m.key)}</span>
              <span>{m.completed ? t.missionDone : `${m.progress}/${m.goal}`}</span>
            </div>
            <div className="mt-1 h-2 rounded-full bg-black/15 overflow-hidden">
              <div className="h-full bg-orange-400 transition-all"
                style={{ width: `${Math.min(100, (m.progress / m.goal) * 100)}%` }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
