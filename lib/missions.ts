import type { SupabaseClient } from '@supabase/supabase-js';
import { MISSIONS, POLICY, type MissionKey } from './policy';

/** 오늘 날짜(캄보디아/한국 시간대 기준 서버 UTC 날짜로 단순화) */
export function todayKey(): string {
  // 캄보디아(UTC+7) 날짜 기준. UTC로 자르면 현지 오전 7시에 미션이 초기화됩니다.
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

/**
 * 미션 진행도를 올리고, 이번에 완료됐으면 보상 코인을 지급합니다.
 * 반환값: 이번 호출로 완료된 미션 키 목록과 지급 코인 합계.
 */
export async function advanceMissions(
  supabase: SupabaseClient,
  studentId: string,
  updates: Partial<Record<MissionKey, number>>, // 더할 값 (combo는 현재 최대값과 비교)
  mode: Partial<Record<MissionKey, 'add' | 'max'>> = {},
): Promise<{ completedNow: MissionKey[]; bonusCoins: number }> {
  const completedNow: MissionKey[] = [];
  let bonusCoins = 0;
  for (const mission of MISSIONS) {
    const delta = updates[mission.key];
    if (!delta) continue;
    const { data: existing } = await supabase
      .from('daily_missions')
      .select('progress, completed_at')
      .eq('student_id', studentId)
      .eq('mission_date', todayKey())
      .eq('mission_key', mission.key)
      .maybeSingle();
    if (existing?.completed_at) continue;
    const prev = existing?.progress ?? 0;
    const next = mode[mission.key] === 'max' ? Math.max(prev, delta) : prev + delta;
    const done = next >= mission.goal;
    const row = {
      student_id: studentId, mission_date: todayKey(), mission_key: mission.key,
      progress: Math.min(next, mission.goal), goal: mission.goal,
      completed_at: done ? new Date().toISOString() : null,
    };
    const { error } = await supabase.from('daily_missions').upsert(row);
    if (error) continue;
    if (done) {
      completedNow.push(mission.key);
      bonusCoins += POLICY.missionCompleteCoins;
    }
  }
  if (bonusCoins > 0) {
    for (let attempt = 0; attempt < 3; attempt++) {
      const { data: student } = await supabase.from('students').select('coins').eq('id', studentId).single();
      if (!student) break;
      const { data: updated } = await supabase.from('students')
        .update({ coins: student.coins + bonusCoins })
        .eq('id', studentId).eq('coins', student.coins).select('id');
      if (updated && updated.length > 0) break;
    }
  }
  return { completedNow, bonusCoins };
}
