import { NextRequest, NextResponse } from 'next/server';
import { getServerSupabase } from '@/lib/supabase/server';
import { isValidPin, verifyPin } from '@/lib/pin';
import { setSession } from '@/lib/session';
import { apiError } from '@/lib/api';

/** PIN 로그인: 학생을 고른 뒤 숫자 4자리 PIN으로 검증합니다. */
export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { studentId?: string; pin?: string };
    if (!body.studentId || !isValidPin(body.pin)) {
      return NextResponse.json({ error: '학생과 PIN을 확인해 주세요.', code: 'pin_format' }, { status: 400 });
    }
    const supabase = getServerSupabase();
    const { data, error } = await supabase
      .from('students')
      .select('id, class_id, name, avatar_id, level, coins, pin_hash, is_active')
      .eq('id', body.studentId)
      .single();
    if (error || !data || !data.is_active || !verifyPin(body.pin, data.pin_hash)) {
      return NextResponse.json({ error: 'PIN이 맞지 않습니다.', code: 'pin_wrong' }, { status: 401 });
    }
    await supabase.from('students').update({ last_login_at: new Date().toISOString() }).eq('id', data.id);
    await setSession(data.id);
    const { pin_hash: _pinHash, is_active: _isActive, ...student } = data;
    return NextResponse.json({ student });
  } catch (error) {
    return apiError(error);
  }
}
