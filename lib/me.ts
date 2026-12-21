"use client";
import { useEffect, useLayoutEffect, useState } from 'react';
import type { MissionState } from './missions';

type Me = { id?: string; name: string; avatar_id: string; level?: number; coins?: number; profile_photo_url?: string | null };
type Saved = { student: Me | null; total?: number; missions?: MissionState[] };
const KEY = 'hancam-me';
const useEarly = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/** 이 탭에서 마지막으로 확인한 학생. 화면을 옮길 때 서버 답을 기다리지 않고 바로 보여주는 데 씁니다. */
export function rememberMe(next: Saved | null) {
  try {
    if (next?.student) sessionStorage.setItem(KEY, JSON.stringify({ ...readMe(), ...next }));
    else sessionStorage.removeItem(KEY);
  } catch { /* 저장 공간을 못 쓰면 매번 서버에 물어봅니다 */ }
}
/** 이 탭에서 확인해 둔 로그인 정보 */
export function readMe(): Saved | null {
  try { return JSON.parse(sessionStorage.getItem(KEY) ?? 'null') as Saved | null; } catch { return null; }
}

/**
 * 로그인한 학생. checked가 false면 아직 모르는 상태이니 '게스트'라고 쓰면 안 됩니다.
 * full이면 게임별 최고 기록 합계(total)와 오늘의 미션까지 가져옵니다. refresh가 바뀌면 다시 읽습니다.
 */
export function useMe({ full = false, refresh }: { full?: boolean; refresh?: unknown } = {}) {
  const [me, setMe] = useState<Saved & { checked: boolean }>({ student: null, checked: false });
  useEarly(() => { const s = readMe(); if (s?.student) setMe({ ...s, checked: true }); }, []);
  useEffect(() => {
    let alive = true;
    fetch(full ? '/api/me' : '/api/auth/me', { cache: 'no-store' })
      .then((r) => { if (!r.ok) throw new Error('api'); return r.json(); })
      .then((d: { student?: Me | null; missions?: MissionState[]; gameSummary?: { bestByGame: Record<string, number> } }) => {
        const next: Saved = { student: d.student ?? null };
        if (full && d.student) next.total = Object.values(d.gameSummary?.bestByGame ?? {}).reduce((a, b) => a + b, 0);
        if (d.missions) next.missions = d.missions;
        rememberMe(next);
        if (alive) setMe((old) => ({ ...(next.student ? old : {}), ...next, checked: true }));
      })
      .catch(() => { if (alive) setMe((old) => ({ ...old, checked: true })); });
    return () => { alive = false; };
  }, [full, refresh]);
  return me;
}
