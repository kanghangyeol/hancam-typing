import { NextResponse } from 'next/server';
import { getServerSupabase } from '@/lib/supabase/server';
import { getSessionStudentId } from '@/lib/session';
import { apiError } from '@/lib/api';

/** 현재 로그인 학생 정보. 게스트면 student: null */
export async function GET() {
  try {
    const studentId = await getSessionStudentId();
    if (!studentId) return NextResponse.json({ student: null });
    const supabase = getServerSupabase();
    const { data, error } = await supabase
      .from('students')
      .select('id, class_id, name, avatar_id, level, coins, is_active')
      .eq('id', studentId)
      .single();
    if (error || !data || !data.is_active) return NextResponse.json({ student: null });
    // profile_photo_url 컬럼이 아직 없는 DB에서도 동작하게 따로 조회합니다.
    let photoUrl: string | null = null;
    const photo = await supabase.from('students').select('profile_photo_url').eq('id', studentId).single();
    if (!photo.error) photoUrl = (photo.data as { profile_photo_url?: string | null }).profile_photo_url ?? null;
    const { is_active: _active, ...student } = data;
    return NextResponse.json({ student: { ...student, profile_photo_url: photoUrl } });
  } catch (error) {
    return apiError(error);
  }
}
