import type { SupabaseClient } from '@supabase/supabase-js';
import { MISSIONS, POLICY, type MissionKey } from './policy';

/** 캄보디아(UTC+7)의 오늘 날짜 */
function todayKey(): string {
  // UTC로 자르면 현지 오전 7시에 미션이 초기화됩니다.
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Phnom_Penh' }).format(new Date());
}

export type MissionState = { key: MissionKey; goal: number; progress: number; completed: boolean };

export async function getMissions(supabase: SupabaseClient, studentId: string): Promise<MissionState[]> {
  const { data } = await supabase
    .from('daily_missions')
    .select('mission_key, progress, goal, completed_at')
    .eq('student_id', studentId)
    .eq('mission_date', todayKey());
  const byKey = new Map((data ?? []).map((r) => [r.mission_key as string, r]));
  return MISSIONS.map((m) => {
    const row = byKey.get(m.key);
    return {
      key: m.key, goal: m.goal,
      progress: Math.min(row?.progress ?? 0, m.goal),
      completed: Boolean(row?.completed_at),
    };
  });
}

/** 게스트에게 보여줄 빈 미션 */
export const EMPTY_MISSIONS: MissionState[] = MISSIONS.map((m) => ({ ...m, progress: 0, completed: false }));

/** 미션 진행도를 한 번에 올립니다. 이번에 끝낸 미션과 줄 코인을 돌려주며, 코인은 부른 쪽에서 지급합니다. */
export async function advanceMissions(
  supabase: SupabaseClient,
  studentId: string,
  updates: Partial<Record<MissionKey, number>>, // 더할 값 (combo는 현재 최대값과 비교)
  mode: Partial<Record<MissionKey, 'add' | 'max'>> = {},
): Promise<{ completedNow: MissionKey[]; bonusCoins: number }> {
  const today = todayKey();
  const { data, error } = await supabase.from('daily_missions').select('mission_key, progress, completed_at')
    .eq('student_id', studentId).eq('mission_date', today);
  if (error) return { completedNow: [], bonusCoins: 0 };
  const byKey = new Map((data ?? []).map((r) => [r.mission_key as string, r]));
  const completedNow: MissionKey[] = [];
  const rows = MISSIONS.flatMap(({ key, goal }) => {
    const delta = updates[key]; const old = byKey.get(key);
    if (!delta || old?.completed_at) return [];
    const prev = old?.progress ?? 0;
    const next = mode[key] === 'max' ? Math.max(prev, delta) : prev + delta;
    if (next >= goal) completedNow.push(key);
    return [{
      student_id: studentId, mission_date: today, mission_key: key, goal,
      progress: Math.min(next, goal), completed_at: next >= goal ? new Date().toISOString() : null,
    }];
  });
  if (rows.length) {
    const saved = await supabase.from('daily_missions').upsert(rows);
    if (saved.error) return { completedNow: [], bonusCoins: 0 };
  }
  return { completedNow, bonusCoins: completedNow.length * POLICY.missionCompleteCoins };
}
