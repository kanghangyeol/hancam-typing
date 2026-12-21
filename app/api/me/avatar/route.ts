import { NextRequest, NextResponse } from 'next/server';
import { getServerSupabase } from '@/lib/supabase/server';
import { getSessionStudentId } from '@/lib/session';
import { findAvatar } from '@/lib/avatars';
import { apiError } from '@/lib/api';

/** 아바타 선택/해금. 잠긴 아바타는 코인을 내고 해금한 뒤 바로 착용합니다. */
export async function POST(request: NextRequest) {
  try {
    const studentId = await getSessionStudentId();
    if (!studentId) return NextResponse.json({ error: '로그인이 필요합니다.', code: 'guest' }, { status: 401 });
    const body = (await request.json()) as { avatarId?: string };
    const avatar = body.avatarId ? findAvatar(body.avatarId) : undefined;
    if (!avatar) return NextResponse.json({ error: '알 수 없는 아바타입니다.', code: 'bad_avatar' }, { status: 400 });

    const supabase = getServerSupabase();
    const { data: student, error: studentError } = await supabase
      .from('students').select('coins').eq('id', studentId).single();
    if (studentError) throw studentError;

    let coins = student.coins as number;
    if (avatar.price > 0) {
      const { data: existing } = await supabase
        .from('avatar_unlocks').select('avatar_id')
        .eq('student_id', studentId).eq('avatar_id', avatar.id).maybeSingle();
      if (!existing) {
        if (coins < avatar.price) {
          return NextResponse.json({ error: '코인이 부족합니다.', code: 'not_enough_coins' }, { status: 400 });
        }
        // 해금 기록을 먼저 넣어 동시 요청의 이중 차감을 막습니다(PK 충돌 = 이미 해금).
        const { error: unlockError } = await supabase
          .from('avatar_unlocks').insert({ student_id: studentId, avatar_id: avatar.id });
        if (unlockError && unlockError.code !== '23505') throw unlockError;
        if (!unlockError) {
          // 코인 차감은 잔액 조건부로. 실패하면 해금 기록을 되돌립니다.
          let deducted = false;
          for (let attempt = 0; attempt < 3 && !deducted; attempt++) {
            const { data: fresh } = await supabase.from('students').select('coins').eq('id', studentId).single();
            if (!fresh || fresh.coins < avatar.price) break;
            const { data: updated } = await supabase.from('students')
              .update({ coins: fresh.coins - avatar.price })
              .eq('id', studentId).eq('coins', fresh.coins).select('coins');
            if (updated && updated.length > 0) { coins = updated[0].coins; deducted = true; }
          }
          if (!deducted) {
            await supabase.from('avatar_unlocks').delete()
              .eq('student_id', studentId).eq('avatar_id', avatar.id);
            return NextResponse.json({ error: '코인이 부족합니다.', code: 'not_enough_coins' }, { status: 400 });
          }
        }
      }
    }
    const { error } = await supabase
      .from('students').update({ avatar_id: avatar.id }).eq('id', studentId);
    if (error) throw error;
    return NextResponse.json({ avatarId: avatar.id, coins });
  } catch (error) {
    return apiError(error);
  }
}
