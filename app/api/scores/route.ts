import { randomUUID } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { getServerSupabase } from '@/lib/supabase/server';
import { getSessionStudentId } from '@/lib/session';
import { GAME_KEYS, type GameKey } from '@/lib/games';
import { GOALS, RANK_SINCE, finalScore } from '@/lib/goals';
import { apiError, isUuid } from '@/lib/api';
import { gameRewardCoins } from '@/lib/policy';
import { addCoins } from '@/lib/coins';
import { advanceMissions } from '@/lib/missions';

/** 게임 점수 저장. 로그인 세션이 있어야 하며, 게스트 기록은 저장하지 않습니다. */
export async function POST(request: NextRequest) {
  try {
    const studentId = await getSessionStudentId();
    if (!studentId) {
      return NextResponse.json({ error: '로그인이 필요합니다.', code: 'guest' }, { status: 401 });
    }
    const body = (await request.json()) as {
      gameKey?: string; language?: string;
      correctCount?: number; maxCombo?: number; levelReached?: number; elapsedSec?: number; id?: string; student?: string;
    };
    // 같은 기록을 다시 보내도 한 번만 저장되게, 화면에서 정한 번호를 그대로 씁니다
    if (body.student && body.student !== studentId) {
      return NextResponse.json({ error: '다른 학생의 기록입니다.', code: 'other_student' }, { status: 409 });
    }
    const id = isUuid(body.id) ? body.id : randomUUID();
    if (!body.gameKey || !(GAME_KEYS as readonly string[]).includes(body.gameKey)) {
      return NextResponse.json({ error: '알 수 없는 게임입니다.' }, { status: 400 });
    }
    // 점수는 서버가 맞힌 개수와 걸린 시간으로 계산합니다. 있을 수 없는 값은 막습니다.
    const game = body.gameKey as GameKey;
    const { goal, limit } = GOALS[game];
    const correctCount = Math.max(0, Math.min(goal, Math.floor(Number(body.correctCount) || 0)));
    // 한 개를 맞힐 때마다 움직임을 보여 주는 0.85초가 꼭 지나갑니다(마지막 한 개는 빼고)
    const least = Math.max(1, (correctCount - 1) * 0.8);
    const elapsed = Math.max(least, Math.min(limit, Number(body.elapsedSec) || limit));
    const durationSec = Math.max(1, Math.round(elapsed));
    const maxCombo = Math.max(0, Math.min(correctCount, Math.floor(Number(body.maxCombo) || 0)));
    const levelReached = Math.max(1, Math.min(1 + correctCount, Math.floor(Number(body.levelReached) || 1)));
    const score = finalScore(game, correctCount, elapsed);
    const supabase = getServerSupabase();
    const { data, error } = await supabase
      .from('game_scores')
      .insert({
        id,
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
    if (error?.code === '23505') return NextResponse.json({ saved: { id }, rewardCoins: 0, completedMissions: [], duplicate: true });
    if (error) throw error;
    // 게임 보상 코인 + 오늘의 미션 진행
    const reward = gameRewardCoins(score);
    // 학생 레벨: 게임을 두 번 끝까지 해낼 때마다 한 단계씩 올라갑니다
    const { count } = await supabase.from('game_scores').select('id', { count: 'exact', head: true })
      .eq('student_id', studentId).gte('score', 1000).gte('created_at', RANK_SINCE);
    const studentLevel = 1 + Math.floor((count ?? 0) / 2);
    const mission = await advanceMissions(supabase, studentId, {
      play_3_games: 1,
      correct_30: correctCount,
      combo_10: maxCombo,
    }, { combo_10: 'max' });
    await addCoins(supabase, studentId, reward + mission.bonusCoins, studentLevel);
    return NextResponse.json({
      saved: data, rewardCoins: reward + mission.bonusCoins, completedMissions: mission.completedNow,
    }, { status: 201 });
  } catch (error) {
    return apiError(error);
  }
}
