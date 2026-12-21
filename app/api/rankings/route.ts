import { NextRequest, NextResponse } from 'next/server';
import { getServerSupabase } from '@/lib/supabase/server';
import { GAME_KEYS } from '@/lib/games';
import { apiError } from '@/lib/api';

/** 게임별 독립 랭킹: ?game=monkey_coconut */
export async function GET(request: NextRequest) {
  try {
    const game = request.nextUrl.searchParams.get('game') ?? 'monkey_coconut';
    if (!(GAME_KEYS as readonly string[]).includes(game)) {
      return NextResponse.json({ error: '알 수 없는 게임입니다.' }, { status: 400 });
    }
    const supabase = getServerSupabase();
    const { data, error } = await supabase
      .from('game_rankings')
      .select('student_id, student_name, avatar_id, class_id, score, correct_count, max_combo, level_reached, created_at')
      .eq('game_key', game)
      .order('score', { ascending: false })
      .limit(50);
    if (error) throw error;
    return NextResponse.json({ game, rankings: data });
  } catch (error) {
    return apiError(error);
  }
}
