import { NextRequest, NextResponse } from 'next/server';
import { getServerSupabase } from '@/lib/supabase/server';
import { getSessionStudentId } from '@/lib/session';
import { TYPING_MODES } from '@/lib/typing';
import { advanceMissions } from '@/lib/missions';
import { apiError } from '@/lib/api';

/** 타자 연습 기록 저장. 게스트는 401. */
export async function POST(request: NextRequest) {
  try {
    const studentId = await getSessionStudentId();
    if (!studentId) {
      return NextResponse.json({ error: '로그인이 필요합니다.', code: 'guest' }, { status: 401 });
    }
    const body = (await request.json()) as {
      mode?: string; language?: string; speed?: number; accuracy?: number; durationSec?: number;
    };
    if (!body.mode || !(TYPING_MODES as string[]).includes(body.mode)) {
      return NextResponse.json({ error: '알 수 없는 모드입니다.', code: 'bad_mode' }, { status: 400 });
    }
    const supabase = getServerSupabase();
    const { data, error } = await supabase
      .from('typing_records')
      .insert({
        student_id: studentId,
        mode: body.mode,
        language: ['ko', 'km', 'en'].includes(body.language ?? '') ? body.language : 'km',
        wpm: Math.max(0, Math.min(800, body.speed ?? 0)),
        accuracy: Math.max(0, Math.min(100, body.accuracy ?? 0)),
        duration_sec: Math.max(1, Math.min(3600, Math.floor(body.durationSec ?? 1))),
      })
      .select('id, created_at')
      .single();
    if (error) throw error;
    const mission = await advanceMissions(supabase, studentId, { typing_1: 1 });
    return NextResponse.json(
      { saved: data, rewardCoins: mission.bonusCoins, completedMissions: mission.completedNow },
      { status: 201 },
    );
  } catch (error) {
    return apiError(error);
  }
}
