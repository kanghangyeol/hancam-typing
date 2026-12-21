import { NextRequest, NextResponse } from 'next/server';
import { getServerSupabase } from '@/lib/supabase/server';
import { getSessionStudentId } from '@/lib/session';
import { GAME_KEYS } from '@/lib/games';
import { STAGES } from '@/lib/maze';
import { apiError } from '@/lib/api';
import { gameRewardCoins } from '@/lib/policy';
import { advanceMissions } from '@/lib/missions';

/** 게임 점수 저장. 로그인 세션이 있어야 하며, 게스트 기록은 저장하지 않습니다. */
export async function POST(request: NextRequest) {
  try {
    const studentId = await getSessionStudentId();
    if (!studentId) {
      return NextResponse.json({ error: '로그인이 필요합니다.', code: 'guest' }, { status: 401 });
    }
    const body = (await request.json()) as {
      gameKey?: string; language?: string; score?: number;
      correctCount?: number; maxCombo?: number; levelReached?: number; durationSec?: number;
    };
    if (!body.gameKey || !(GAME_KEYS as readonly string[]).includes(body.gameKey)) {
      return NextResponse.json({ error: '알 수 없는 게임입니다.' }, { status: 400 });
    }
    // 점수 조작 방지: 게임 규칙상 가능한 범위로 값을 제한합니다.
    const durationSec = Math.max(1, Math.min(600, Math.floor(body.durationSec ?? 60)));
    const correctCount = Math.max(0, Math.min(Math.min(durationSec, 120) * 2, Math.floor(body.correctCount ?? 0)));
    const maxCombo = Math.max(0, Math.min(correctCount, Math.floor(body.maxCombo ?? 0)));
    const levelReached = Math.max(1, Math.min(1 + Math.floor(correctCount / 5), Math.floor(body.levelReached ?? 1)));
    const maxScore = body.gameKey === 'maze'
      // 단계마다 300 + 단계*150 + 남은 시간*10 + 목숨*50, 마지막에 걸음 점수
      ? 600 + Math.min(correctCount, STAGES.length) * (300 + 750 + 1200 + 150)
      : correctCount * (100 + correctCount * 10) * levelReached;
    const score = Math.max(0, Math.min(maxScore, Math.floor(body.score ?? 0)));
    // 같은 제출이 중복으로 들어오면 보상·미션을 다시 지급하지 않습니다.
    if (isDuplicateSubmission(studentId, body.gameKey, score, correctCount, maxCombo)) {
      return NextResponse.json({ saved: null, rewardCoins: 0, completedMissions: [], duplicate: true }, { status: 201 });
    }
    const supabase = getServerSupabase();
    const { data, error } = await supabase
      .from('game_scores')
      .insert({
        student_id: studentId,
        game_key: body.gameKey,
        language: ['ko', 'km', 'en'].includes(body.language ?? '') ? body.language : 'km',
        score,
        correct_count: correctCount,
        max_combo: maxCombo,
        level_reached: levelReached,
        duration_sec: durationSec,
      })
      .select('id, score, created_at')
      .single();
    if (error) throw error;
    // 게임 보상 코인 + 오늘의 미션 진행
    const reward = gameRewardCoins(score);
    // 코인·레벨 갱신: 동시 제출 시 덮어쓰지 않도록 조건부 업데이트를 재시도합니다.
    for (let attempt = 0; attempt < 3; attempt++) {
      const { data: student } = await supabase.from('students').select('coins, level').eq('id', studentId).single();
      if (!student) break;
      const { data: updated } = await supabase.from('students').update({
        coins: student.coins + reward,
        level: Math.max(student.level, levelReached),
      }).eq('id', studentId).eq('coins', student.coins).select('id');
      if (updated && updated.length > 0) break;
    }
    const mission = await advanceMissions(supabase, studentId, {
      play_3_games: 1,
      correct_30: correctCount,
      combo_10: maxCombo,
    }, { combo_10: 'max' });
    return NextResponse.json({
      saved: data, rewardCoins: reward + mission.bonusCoins, completedMissions: mission.completedNow,
    }, { status: 201 });
  } catch (error) {
    return apiError(error);
  }
}

const recentSubmissions = new Map<string, number>();
function isDuplicateSubmission(studentId: string, gameKey: string, score: number, correct: number, combo: number): boolean {
  const key = `${studentId}|${gameKey}|${score}|${correct}|${combo}`;
  const now = Date.now();
  const last = recentSubmissions.get(key);
  recentSubmissions.set(key, now);
  if (recentSubmissions.size > 2000) {
    for (const [k, v] of recentSubmissions) if (now - v > 60_000) recentSubmissions.delete(k);
  }
  return last !== undefined && now - last < 10_000;
}
