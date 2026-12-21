import { NextRequest, NextResponse } from 'next/server';
import { getServerSupabase } from '@/lib/supabase/server';
import { isAdmin } from '@/lib/session';
import { hashPin, isValidPin } from '@/lib/pin';
import { apiError } from '@/lib/api';

async function guard() {
  if (!process.env.ADMIN_PASSWORD) {
    return NextResponse.json(
      { error: 'ADMIN_PASSWORD 환경변수가 설정되지 않았습니다.', code: 'admin_not_configured' },
      { status: 503 },
    );
  }
  if (!(await isAdmin())) {
    return NextResponse.json({ error: '운영자 로그인이 필요합니다.', code: 'admin_required' }, { status: 401 });
  }
  return null;
}

async function audit(action: string, targetType: string, targetId: string | null, detail: unknown) {
  try {
    const supabase = getServerSupabase();
    await supabase.from('admin_audit_logs').insert({
      action, target_type: targetType, target_id: targetId, detail: detail ?? null,
    });
  } catch {
    // 감사 로그 실패가 관리 작업을 막지 않게 합니다.
  }
}

/** 운영자 데이터: 학생 전체, 반, 최근 점수, 감사 로그 */
export async function GET() {
  try {
    const blocked = await guard();
    if (blocked) return blocked;
    const supabase = getServerSupabase();
    const [students, classes, scores, logs] = await Promise.all([
      supabase.from('students')
        .select('id, class_id, name, avatar_id, level, coins, is_active, created_at, last_login_at')
        .order('created_at', { ascending: false }).limit(500),
      supabase.from('classes').select('id, name, sort_order').order('sort_order'),
      supabase.from('game_scores')
        .select('id, student_id, game_key, language, score, correct_count, max_combo, is_hidden, created_at')
        .order('created_at', { ascending: false }).limit(100),
      supabase.from('admin_audit_logs')
        .select('id, action, target_type, target_id, detail, created_at')
        .order('created_at', { ascending: false }).limit(50),
    ]);
    if (students.error) throw students.error;
    if (classes.error) throw classes.error;
    if (scores.error) throw scores.error;
    const nameById = new Map((students.data ?? []).map((s) => [s.id, s.name]));
    return NextResponse.json({
      students: students.data, classes: classes.data,
      scores: (scores.data ?? []).map((s) => ({ ...s, student_name: nameById.get(s.student_id) ?? '?' })),
      auditLogs: logs.data ?? [],
    });
  } catch (error) {
    return apiError(error);
  }
}

type ActionBody = {
  action?: string; studentId?: string; scoreId?: string; classId?: string;
  name?: string; pin?: string; hidden?: boolean; active?: boolean;
};

/** 운영자 액션: PIN 초기화, 비활성화/삭제(소프트), 점수 숨기기/삭제, 반 관리 */
export async function POST(request: NextRequest) {
  try {
    const blocked = await guard();
    if (blocked) return blocked;
    const body = (await request.json()) as ActionBody;
    const supabase = getServerSupabase();

    switch (body.action) {
      case 'resetPin': {
        if (!body.studentId || !isValidPin(body.pin)) {
          return NextResponse.json({ error: '학생과 숫자 4자리 PIN이 필요합니다.' }, { status: 400 });
        }
        const { error } = await supabase.from('students')
          .update({ pin_hash: hashPin(body.pin) }).eq('id', body.studentId);
        if (error) throw error;
        await audit('reset_pin', 'student', body.studentId, null);
        return NextResponse.json({ ok: true });
      }
      case 'setActive': {
        if (!body.studentId) return NextResponse.json({ error: '학생이 필요합니다.' }, { status: 400 });
        const { error } = await supabase.from('students')
          .update({ is_active: Boolean(body.active) }).eq('id', body.studentId);
        if (error) throw error;
        await audit(body.active ? 'activate_student' : 'deactivate_student', 'student', body.studentId, null);
        return NextResponse.json({ ok: true });
      }
      case 'deleteStudent': {
        // 소프트 삭제: 비활성화 + 이름 표시 변경. 기록은 남습니다.
        if (!body.studentId) return NextResponse.json({ error: '학생이 필요합니다.' }, { status: 400 });
        const { data: student } = await supabase.from('students')
          .select('name').eq('id', body.studentId).single();
        const { error } = await supabase.from('students')
          .update({ is_active: false, name: `${student?.name ?? ''} (삭제됨)` }).eq('id', body.studentId);
        if (error) throw error;
        await audit('delete_student_soft', 'student', body.studentId, { name: student?.name });
        return NextResponse.json({ ok: true });
      }
      case 'moveClass': {
        if (!body.studentId) return NextResponse.json({ error: '학생이 필요합니다.' }, { status: 400 });
        const { error } = await supabase.from('students')
          .update({ class_id: body.classId ?? null }).eq('id', body.studentId);
        if (error) throw error;
        await audit('move_class', 'student', body.studentId, { classId: body.classId ?? null });
        return NextResponse.json({ ok: true });
      }
      case 'setScoreHidden': {
        if (!body.scoreId) return NextResponse.json({ error: '점수가 필요합니다.' }, { status: 400 });
        const { error } = await supabase.from('game_scores')
          .update({ is_hidden: Boolean(body.hidden) }).eq('id', body.scoreId);
        if (error) throw error;
        await audit(body.hidden ? 'hide_score' : 'unhide_score', 'game_score', body.scoreId, null);
        return NextResponse.json({ ok: true });
      }
      case 'deleteScore': {
        if (!body.scoreId) return NextResponse.json({ error: '점수가 필요합니다.' }, { status: 400 });
        const { error } = await supabase.from('game_scores').delete().eq('id', body.scoreId);
        if (error) throw error;
        await audit('delete_score', 'game_score', body.scoreId, null);
        return NextResponse.json({ ok: true });
      }
      case 'createClass': {
        const name = body.name?.trim();
        if (!name) return NextResponse.json({ error: '반 이름이 필요합니다.' }, { status: 400 });
        const { data: last } = await supabase.from('classes')
          .select('sort_order').order('sort_order', { ascending: false }).limit(1).maybeSingle();
        const { error } = await supabase.from('classes')
          .insert({ name, sort_order: (last?.sort_order ?? 0) + 1 });
        if (error) throw error;
        await audit('create_class', 'class', null, { name });
        return NextResponse.json({ ok: true });
      }
      case 'renameClass': {
        const name = body.name?.trim();
        if (!body.classId || !name) return NextResponse.json({ error: '반과 이름이 필요합니다.' }, { status: 400 });
        const { error } = await supabase.from('classes').update({ name }).eq('id', body.classId);
        if (error) throw error;
        await audit('rename_class', 'class', body.classId, { name });
        return NextResponse.json({ ok: true });
      }
      case 'deleteClass': {
        if (!body.classId) return NextResponse.json({ error: '반이 필요합니다.' }, { status: 400 });
        const { error } = await supabase.from('classes').delete().eq('id', body.classId);
        if (error) throw error;
        await audit('delete_class', 'class', body.classId, null);
        return NextResponse.json({ ok: true });
      }
      default:
        return NextResponse.json({ error: '알 수 없는 액션입니다.' }, { status: 400 });
    }
  } catch (error) {
    return apiError(error);
  }
}
