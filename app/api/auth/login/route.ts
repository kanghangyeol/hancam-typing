import { NextRequest, NextResponse } from 'next/server';
import { getServerSupabase } from '@/lib/supabase/server';
import { isValidPin, verifyPin } from '@/lib/pin';
import { setSession } from '@/lib/session';
import { apiError } from '@/lib/api';
import { clearFailures, clientIp, isRateLimited, recordFailure } from '@/lib/ratelimit';

/** PIN 로그인: 학생을 고른 뒤 숫자 4자리 PIN으로 검증합니다. */
export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { studentId?: string; pin?: string };
    if (!body.studentId || !isValidPin(body.pin)) {
      return NextResponse.json({ error: '학생과 PIN을 확인해 주세요.', code: 'pin_format' }, { status: 400 });
    }
    const limitKey = `pin:${body.studentId}:${clientIp(request)}`;
    if (isRateLimited(limitKey, 8)) {
      return NextResponse.json({ error: '시도가 너무 많습니다.', code: 'too_many_attempts' }, { status: 429 });
    }
    const supabase = getServerSupabase();
    const { data, error } = await supabase
      .from('students')
      .select('id, class_id, name, avatar_id, level, coins, pin_hash, is_active')
      .eq('id', body.studentId)
      .single();
    if (error || !data || !data.is_active || !verifyPin(body.pin, data.pin_hash)) {
      recordFailure(limitKey, 5 * 60 * 1000);
      return NextResponse.json({ error: 'PIN이 맞지 않습니다.', code: 'pin_wrong' }, { status: 401 });
    }
    clearFailures(limitKey);
    // 설정 칸을 아직 만들지 않은 데이터베이스에서도 로그인되게 따로 읽습니다
    const [, saved] = await Promise.all([
      supabase.from('students').update({ last_login_at: new Date().toISOString() }).eq('id', data.id),
      supabase.from('students').select('settings').eq('id', data.id).single(),
    ]);
    await setSession(data.id);
    const { pin_hash: _pinHash, is_active: _isActive, ...student } = data;
    return NextResponse.json({ student, settings: saved.error ? null : (saved.data as { settings?: unknown }).settings ?? null });
  } catch (error) {
    return apiError(error);
  }
}
