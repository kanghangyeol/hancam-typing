import { NextRequest, NextResponse } from 'next/server';
import { getServerSupabase } from '@/lib/supabase/server';
import { getSessionStudentId } from '@/lib/session';
import { apiError } from '@/lib/api';
import { cleanSettings } from '@/lib/settings-shape';

/** 내 설정 저장. 화면이 가진 설정 전체를 보내면 그대로 바꿉니다. */
export async function POST(request: NextRequest) {
  try {
    const studentId = await getSessionStudentId();
    if (!studentId) return NextResponse.json({ error: '로그인이 필요합니다.', code: 'guest' }, { status: 401 });
    const body = (await request.json().catch(() => ({}))) as { student?: string; settings?: unknown };
    if (body.student && body.student !== studentId) {
      return NextResponse.json({ error: '다른 학생의 설정입니다.', code: 'other_student' }, { status: 409 });
    }
    const { error } = await getServerSupabase().from('students').update({ settings: cleanSettings(body.settings) }).eq('id', studentId);
    // 설정 칸을 아직 만들지 않은 데이터베이스: 컴퓨터에만 저장된 채로 둡니다
    if (error && ['42703', 'PGRST204'].includes(error.code)) return NextResponse.json({ stored: false });
    if (error) throw error;
    return NextResponse.json({ stored: true });
  } catch (error) {
    return apiError(error);
  }
}
