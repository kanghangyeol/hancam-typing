import { NextRequest, NextResponse } from 'next/server';
import { getServerSupabase } from '@/lib/supabase/server';
import { getSessionStudentId } from '@/lib/session';
import { GAME_KEYS, type GameKey } from '@/lib/games';
import { TYPING_MODES } from '@/lib/typing';
import { getRanking } from '@/lib/rankings';
import { apiError } from '@/lib/api';

/**
 * 순위. ?game=게임이름 · total(전체) · typing(타자)
 * 방금 기록을 저장했으면 &fresh=1 로 기억해 둔 순위를 건너뜁니다.
 * 타자는 &mode=word&lang=ko 를 붙이면 그 모드에서 빠른 타수순입니다.
 */
export async function GET(request: NextRequest) {
  try {
    const q = request.nextUrl.searchParams;
    const game = q.get('game') ?? 'total';
    const mode = q.get('mode'); const lang = q.get('lang') ?? 'km';
    const known = game === 'total' || game === 'typing' || (GAME_KEYS as readonly string[]).includes(game);
    if (!known || (mode && !(TYPING_MODES as string[]).includes(mode)) || !['ko', 'km', 'en'].includes(lang)) {
      return NextResponse.json({ error: '알 수 없는 게임입니다.' }, { status: 400 });
    }
    const [all, myId] = await Promise.all([
      getRanking(getServerSupabase(), game as GameKey | 'total' | 'typing', game === 'typing' ? mode : null, lang, q.has('fresh')),
      getSessionStudentId(),
    ]);
    // 글마다 길이가 달라 걸린 시간 대신 타수로 견줍니다
    const shown = all.map(({ sec: _sec, ...r }, i) => ({ ...r, rank: i + 1 }));
    return NextResponse.json({
      game, total: all.length, rankings: shown.slice(0, 50),
      me: shown.find((r) => r.student_id === myId) ?? null,
    });
  } catch (error) {
    return apiError(error);
  }
}
