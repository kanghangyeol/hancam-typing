import { NextRequest, NextResponse } from 'next/server';
import { getServerSupabase } from '@/lib/supabase/server';
import { hashPin, isValidPin, verifyPin } from '@/lib/pin';
import { setSession } from '@/lib/session';
import { apiError } from '@/lib/api';
import { POLICY } from '@/lib/policy';
import { FREE_AVATAR_IDS, findAvatar } from '@/lib/avatars';

/** 학생 명단 (로그인 화면). PIN 해시는 절대 내려보내지 않습니다. */
export async function GET(request: NextRequest) {
  try {
    const supabase = getServerSupabase();
    const classId = request.nextUrl.searchParams.get('classId');
    let query = supabase.from('students_public').select('id, class_id, name, avatar_id, level').order('name').limit(1000);
    if (classId) query = query.eq('class_id', classId);
    const { data, error } = await query;
    if (error) throw error;
    return NextResponse.json({ students: data });
  } catch (error) {
    return apiError(error);
  }
}

/** 학생 가입: 이름 + 반 + 아바타 + 숫자 4자리 PIN */
export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      name?: string; classId?: string | null; avatarId?: string; pin?: string;
    };
    const name = body.name?.replace(/[\u0000-\u001f\u007f]/g, '').trim();
    if (!name || name.length > 30) {
      return NextResponse.json({ error: '이름을 입력해 주세요.', code: 'name_required' }, { status: 400 });
    }
    if (!isValidPin(body.pin)) {
      return NextResponse.json({ error: 'PIN은 숫자 4자리여야 합니다.', code: 'pin_format' }, { status: 400 });
    }
    const supabase = getServerSupabase();
    let classId: string | null = null;
    if (body.classId) {
      const { data: cls } = await supabase.from('classes').select('id').eq('id', body.classId).maybeSingle();
      if (!cls) {
        return NextResponse.json({ error: '반을 확인해 주세요.', code: 'bad_class' }, { status: 400 });
      }
      classId = cls.id;
    }
    const avatarId = body.avatarId && findAvatar(body.avatarId)?.price === 0 ? body.avatarId : 'monkey';
    // 가입은 됐는데 응답이 끊겨 다시 누른 경우: 방금 만든 계정으로 들어가게 해 두 개가 생기지 않게 합니다
    let recent = supabase.from('students').select('id, class_id, name, avatar_id, level, coins, pin_hash')
      .eq('name', name).eq('avatar_id', avatarId).eq('is_active', true).gte('created_at', new Date(Date.now() - 60_000).toISOString());
    recent = classId ? recent.eq('class_id', classId) : recent.is('class_id', null);
    const again = (await recent.limit(3)).data?.find((s) => verifyPin(body.pin!, s.pin_hash));
    if (again) {
      const { pin_hash: _hash, ...student } = again;
      await setSession(student.id);
      return NextResponse.json({ student }, { status: 201 });
    }
    const { data, error } = await supabase
      .from('students')
      .insert({
        name,
        class_id: classId,
        avatar_id: avatarId,
        pin_hash: hashPin(body.pin),
        coins: POLICY.signupCoins,
      })
      .select('id, class_id, name, avatar_id, level, coins')
      .single();
    if (error) throw error;
    // 무료 아바타 해금 기록
    await supabase.from('avatar_unlocks').insert(
      FREE_AVATAR_IDS.map((avatar_id) => ({ student_id: data.id, avatar_id })),
    );
    await setSession(data.id);
    return NextResponse.json({ student: data }, { status: 201 });
  } catch (error) {
    return apiError(error);
  }
}
