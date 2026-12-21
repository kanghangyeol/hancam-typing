"use client";
import { useEffect, useLayoutEffect, useState } from 'react';
import type { MissionState } from './missions';
import { readMe, rememberMe, type Me, type Saved } from './me-store';
import { call, settleLogout } from './net';

export { readMe, rememberMe };

const useEarly = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/**
 * 로그인한 학생. checked가 false면 아직 모르는 상태이니 '게스트'라고 쓰면 안 됩니다.
 * full이면 게임별 최고 기록 합계(total)와 오늘의 미션까지 가져옵니다. refresh가 바뀌면 다시 읽습니다.
 */
export function useMe({ full = false, refresh }: { full?: boolean; refresh?: unknown } = {}) {
  const [me, setMe] = useState<Saved & { checked: boolean }>({ student: null, checked: false });
  useEarly(() => { const s = readMe(); if (s?.student) setMe({ ...s, checked: true }); }, []);
  useEffect(() => {
    let alive = true;
    settleLogout()
      .then((ok) => (ok ? call(full ? '/api/me' : '/api/auth/me', { cache: 'no-store' }, { tries: 3 }) : null))
      .then((r) => { if (!r?.ok) throw new Error('api'); return r.json(); })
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
