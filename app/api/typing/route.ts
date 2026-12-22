import { randomUUID } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { getServerSupabase } from '@/lib/supabase/server';
import { getSessionStudentId } from '@/lib/session';
import { TYPING_MODES, graphemes, keystrokes, textFor, type TypingMode } from '@/lib/typing';
import { addCoins } from '@/lib/coins';
import { advanceMissions } from '@/lib/missions';
import { apiError, isUuid } from '@/lib/api';

/** 타자 연습 기록 저장. 게스트는 401. */
export async function POST(request: NextRequest) {
  try {
    const studentId = await getSessionStudentId();
    if (!studentId) {
      return NextResponse.json({ error: '로그인이 필요합니다.', code: 'guest' }, { status: 401 });
    }
    const body = (await request.json()) as {
      mode?: string; language?: string; accuracy?: number; elapsedSec?: number; n?: number; id?: string; student?: string;
    };
    // 같은 기록을 다시 보내도 한 번만 저장되게, 화면에서 정한 번호를 그대로 씁니다
    if (body.student && body.student !== studentId) {
      return NextResponse.json({ error: '다른 학생의 기록입니다.', code: 'other_student' }, { status: 409 });
    }
    const id = isUuid(body.id) ? body.id : randomUUID();
    if (!body.mode || !(TYPING_MODES as string[]).includes(body.mode)) {
      return NextResponse.json({ error: '알 수 없는 모드입니다.', code: 'bad_mode' }, { status: 400 });
    }
    const language = (['ko', 'km', 'en'].includes(body.language ?? '') ? body.language : 'km') as 'ko' | 'km' | 'en';
    const text = textFor(body.mode as TypingMode, language, Number(body.n) || 0);
    // 타수는 서버가 글의 길이와 걸린 시간으로 계산합니다. 사람이 칠 수 없는 속도는 막습니다.
    const sec = Math.max(keystrokes(text).length * 0.05, Math.min(3600, Number(body.elapsedSec) || 3600));
    const supabase = getServerSupabase();
    const { data, error } = await supabase
      .from('typing_records')
      .insert({
        id,
        student_id: studentId,
        mode: body.mode,
        language,
        wpm: Math.round((graphemes(text).length / (sec / 60)) * 100) / 100,
        accuracy: Math.max(0, Math.min(100, Number(body.accuracy) || 0)),
        duration_sec: Math.max(1, Math.round(sec)),
      })
      .select('id, created_at')
      .single();
    if (error?.code === '23505') return NextResponse.json({ saved: { id }, rewardCoins: 0, completedMissions: [], duplicate: true });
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
