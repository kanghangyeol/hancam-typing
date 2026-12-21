import { NextRequest, NextResponse } from 'next/server';
import { getServerSupabase } from '@/lib/supabase/server';
import { getSessionStudentId } from '@/lib/session';
import { GAME_KEYS } from '@/lib/games';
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
    const score = Math.max(0, Math.min(1_000_000, Math.floor(body.score ?? 0)));
    const supabase = getServerSupabase();
    const { data, error } = await supabase
      .from('game_scores')
      .insert({
        student_id: studentId,
        game_key: body.gameKey,
        language: ['ko', 'km', 'en'].includes(body.language ?? '') ? body.language : 'km',
        score,
        correct_count: Math.max(0, Math.floor(body.correctCount ?? 0)),
        max_combo: Math.max(0, Math.floor(body.maxCombo ?? 0)),
        level_reached: Math.max(1, Math.floor(body.levelReached ?? 1)),
        duration_sec: Math.max(1, Math.floor(body.durationSec ?? 60)),
      })
      .select('id, score, created_at')
      .single();
    if (error) throw error;
    // 게임 보상 코인 + 오늘의 미션 진행
    const reward = gameRewardCoins(score);
    if (reward > 0) {
      const { data: student } = await supabase.from('students').select('coins, level').eq('id', studentId).single();
      if (student) {
        await supabase.from('students').update({
          coins: student.coins + reward,
          level: Math.max(student.level, Math.max(1, Math.floor(body.levelReached ?? 1))),
        }).eq('id', studentId);
      }
    }
    const mission = await advanceMissions(supabase, studentId, {
      play_3_games: 1,
      correct_30: Math.max(0, Math.floor(body.correctCount ?? 0)),
      combo_10: Math.max(0, Math.floor(body.maxCombo ?? 0)),
    }, { combo_10: 'max' });
    return NextResponse.json({
      saved: data, rewardCoins: reward + mission.bonusCoins, completedMissions: mission.completedNow,
    }, { status: 201 });
  } catch (error) {
    return apiError(error);
  }
}
