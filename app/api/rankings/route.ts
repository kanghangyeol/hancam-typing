import { NextRequest, NextResponse } from 'next/server';
import { getServerSupabase } from '@/lib/supabase/server';
import { GAME_KEYS } from '@/lib/games';
import { apiError } from '@/lib/api';

type Best = { student_id: string; student_name: string; avatar_id: string; score: number };

/** 전체 순위: 학생마다 게임별 최고 점수를 모두 더합니다. */
async function totalRanking(supabase: ReturnType<typeof getServerSupabase>) {
  const sum = new Map<string, Best & { games: number }>();
  const PAGE = 1000;
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await supabase.from('game_rankings')
      .select('student_id, student_name, avatar_id, score')
      .order('student_id').order('game_key').range(from, from + PAGE - 1);
    if (error) throw error;
    for (const r of data as Best[]) {
      const s = sum.get(r.student_id) ?? { ...r, score: 0, games: 0 };
      s.score += r.score; s.games += 1;
      sum.set(r.student_id, s);
    }
    if (data.length < PAGE) break;
  }
  return [...sum.values()].sort((a, b) => b.score - a.score).slice(0, 50);
}

/** 게임별 랭킹: ?game=monkey_coconut, 전체 순위: ?game=total */
export async function GET(request: NextRequest) {
  try {
    const game = request.nextUrl.searchParams.get('game') ?? 'monkey_coconut';
    if (game !== 'total' && !(GAME_KEYS as readonly string[]).includes(game)) {
      return NextResponse.json({ error: '알 수 없는 게임입니다.' }, { status: 400 });
    }
    const supabase = getServerSupabase();
    if (game === 'total') return NextResponse.json({ game, rankings: await totalRanking(supabase) });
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
