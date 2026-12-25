import { NextResponse } from 'next/server';
import { getServerSupabase } from '@/lib/supabase/server';
import { getSessionStudentId } from '@/lib/session';
import { EMPTY_MISSIONS, getMissions } from '@/lib/missions';
import { FREE_AVATAR_IDS } from '@/lib/avatars';
import { RANK_SINCE, countsForRank } from '@/lib/goals';
import { apiError } from '@/lib/api';

/** 내 기록 화면 데이터: 프로필, 해금 아바타, 미션, 타자 분석, 게임별 최고 점수 */
export async function GET() {
  try {
    const studentId = await getSessionStudentId();
    if (!studentId) return NextResponse.json({ guest: true, student: null, missions: EMPTY_MISSIONS });
    const supabase = getServerSupabase();
    const [studentRes, unlockRes, typingRes, fastRes, bestRes, playedRes, missions, photo] = await Promise.all([
      supabase.from('students').select('id, class_id, name, avatar_id, level, coins').eq('id', studentId).single(),
      supabase.from('avatar_unlocks').select('avatar_id').eq('student_id', studentId),
      supabase.from('typing_records')
        .select('mode, language, wpm, accuracy, duration_sec, created_at', { count: 'exact' })
        .eq('student_id', studentId).order('created_at', { ascending: false }).limit(50),
      supabase.from('typing_records').select('wpm').eq('student_id', studentId).order('wpm', { ascending: false }).limit(1),
      // 예전 방식의 점수는 비교할 수 없어 뺍니다
      supabase.from('game_scores').select('game_key, score, created_at')
        .eq('student_id', studentId).eq('is_hidden', false).gte('created_at', RANK_SINCE)
        .order('created_at', { ascending: false }).limit(1000),
      supabase.from('game_scores').select('id', { count: 'exact', head: true }).eq('student_id', studentId).eq('is_hidden', false),
      getMissions(supabase, studentId),
      supabase.from('students').select('profile_photo_url').eq('id', studentId).single(),
    ]);
    if (studentRes.error) throw studentRes.error;
    let photoUrl: string | null = null;
    if (!photo.error) photoUrl = (photo.data as { profile_photo_url?: string | null }).profile_photo_url ?? null;

    const typing = typingRes.data ?? [];
    const bestByGame: Record<string, number> = {};
    for (const s of (bestRes.data ?? []).filter((r) => countsForRank(r.game_key, r.created_at))) bestByGame[s.game_key] = Math.max(bestByGame[s.game_key] ?? 0, s.score);
    const avg = (rows: number[]) => (rows.length ? Math.round((rows.reduce((a, b) => a + b, 0) / rows.length) * 10) / 10 : 0);

    return NextResponse.json({
      guest: false,
      student: { ...studentRes.data, profile_photo_url: photoUrl },
      unlockedAvatars: [...new Set([...FREE_AVATAR_IDS, ...(unlockRes.data ?? []).map((r) => r.avatar_id)])],
      missions,
      typingSummary: {
        count: typingRes.count ?? typing.length,
        avgSpeed: avg(typing.map((r) => Number(r.wpm))),
        bestSpeed: Number(fastRes.data?.[0]?.wpm ?? 0),
        avgAccuracy: avg(typing.map((r) => Number(r.accuracy))),
      },
      recentTyping: typing.slice(0, 10),
      gameSummary: { totalGames: playedRes.count ?? 0, bestByGame },
    });
  } catch (error) {
    return apiError(error);
  }
}
