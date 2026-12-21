import { NextResponse } from 'next/server';
import { getServerSupabase } from '@/lib/supabase/server';
import { getSessionStudentId } from '@/lib/session';
import { getMissions } from '@/lib/missions';
import { MISSIONS } from '@/lib/policy';
import { apiError } from '@/lib/api';

export async function GET() {
  try {
    const studentId = await getSessionStudentId();
    if (!studentId) {
      return NextResponse.json({
        missions: MISSIONS.map((m) => ({ key: m.key, goal: m.goal, progress: 0, completed: false })),
        guest: true,
      });
    }
    const supabase = getServerSupabase();
    return NextResponse.json({ missions: await getMissions(supabase, studentId), guest: false });
  } catch (error) {
    return apiError(error);
  }
}
