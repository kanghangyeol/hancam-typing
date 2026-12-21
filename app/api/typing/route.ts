import { NextRequest, NextResponse } from 'next/server';
import { getServerSupabase } from '@/lib/supabase/server';
import { getSessionStudentId } from '@/lib/session';
import { TYPING_MODES, graphemes, keystrokes, textFor, type TypingMode } from '@/lib/typing';
import { addCoins } from '@/lib/coins';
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
      mode?: string; language?: string; accuracy?: number; elapsedSec?: number;
    };
    if (!body.mode || !(TYPING_MODES as string[]).includes(body.mode)) {
      return NextResponse.json({ error: '알 수 없는 모드입니다.', code: 'bad_mode' }, { status: 400 });
    }
    const language = (['ko', 'km', 'en'].includes(body.language ?? '') ? body.language : 'km') as 'ko' | 'km' | 'en';
    const text = textFor(body.mode as TypingMode, language);
    // 타수는 서버가 글의 길이와 걸린 시간으로 계산합니다. 사람이 칠 수 없는 속도는 막습니다.
    const sec = Math.max(keystrokes(text).length * 0.05, Math.min(3600, Number(body.elapsedSec) || 3600));
    const supabase = getServerSupabase();
    const { data, error } = await supabase
      .from('typing_records')
      .insert({
        student_id: studentId,
        mode: body.mode,
        language,
        wpm: Math.round((graphemes(text).length / (sec / 60)) * 100) / 100,
        accuracy: Math.max(0, Math.min(100, Number(body.accuracy) || 0)),
        duration_sec: Math.max(1, Math.round(sec)),
      })
      .select('id, created_at')
      .single();
    if (error) throw error;
    const mission = await advanceMissions(supabase, studentId, { typing_1: 1 });
    if (mission.bonusCoins) await addCoins(supabase, studentId, mission.bonusCoins);
    return NextResponse.json(
      { saved: data, rewardCoins: mission.bonusCoins, completedMissions: mission.completedNow },
      { status: 201 },
    );
  } catch (error) {
    return apiError(error);
  }
}
