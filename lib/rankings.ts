import type { SupabaseClient } from '@supabase/supabase-js';
import type { GameKey } from './games';
import { RANK_SINCE } from './goals';

type RankRow = { student_id: string; student_name: string; avatar_id: string; score: number; games?: number; sec?: number; accuracy?: number };
type Raw = { student_id: string; score?: number; game_key?: string; wpm?: number; accuracy?: number; duration_sec: number; students: { name: string; avatar_id: string } | null };

const PAGE = 1000;
const who = 'students!inner(name, avatar_id, is_active)';

async function pages(query: (from: number, to: number) => PromiseLike<{ data: unknown; error: unknown }>): Promise<Raw[]> {
  const all: Raw[] = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await query(from, from + PAGE - 1);
    if (error) throw error;
    const rows = (data ?? []) as Raw[];
    all.push(...rows);
    if (rows.length < PAGE) return all;
  }
}

async function games(db: SupabaseClient, game: GameKey | 'total'): Promise<RankRow[]> {
  const rows = await pages((a, b) => {
    let q = db.from('game_scores').select(`student_id, game_key, score, duration_sec, ${who}`)
      .eq('is_hidden', false).eq('students.is_active', true).gte('created_at', RANK_SINCE);
    if (game !== 'total') q = q.eq('game_key', game);
    // 같은 점수면 짧게 걸린 쪽, 그다음 먼저 세운 쪽이 앞입니다
    return q.order('score', { ascending: false }).order('duration_sec').order('created_at').order('id').range(a, b);
  });
  const seen = new Set<string>(); const byKid = new Map<string, RankRow>();
  for (const r of rows) {
    const id = `${r.student_id}|${r.game_key}`;
    if (seen.has(id) || !r.students) continue;
    seen.add(id);
    const kid = byKid.get(r.student_id) ?? { student_id: r.student_id, student_name: r.students.name, avatar_id: r.students.avatar_id, score: 0, games: 0 };
    kid.score += r.score ?? 0; kid.games! += 1;
    byKid.set(r.student_id, kid);
  }
  const list = [...byKid.values()];
  return game === 'total' ? list.sort((a, b) => b.score - a.score) : list;
}

/** 타자: mode가 있으면 같은 글을 끝낸 시간순, 없으면 가장 빠른 타수순 */
async function typing(db: SupabaseClient, mode: string | null, lang: string): Promise<RankRow[]> {
  const rows = await pages((a, b) => {
    let q = db.from('typing_records').select(`student_id, wpm, accuracy, duration_sec, ${who}`)
      .eq('students.is_active', true);
    if (mode) q = q.eq('mode', mode).eq('language', lang);
    return q.order('wpm', { ascending: false }).order('accuracy', { ascending: false }).order('created_at').order('id').range(a, b);
  });
  const seen = new Set<string>(); const out: RankRow[] = [];
  for (const r of rows) {
    if (seen.has(r.student_id) || !r.students) continue;
    seen.add(r.student_id);
    out.push({ student_id: r.student_id, student_name: r.students.name, avatar_id: r.students.avatar_id, score: Math.round(Number(r.wpm)), sec: Number(r.wpm), accuracy: Number(r.accuracy) });
  }
  return out;
}

// 여러 아이가 함께 결과 화면을 보고 있어도 DB를 덜 읽도록 아주 잠깐만 기억합니다
const memo = new Map<string, { at: number; rows: Promise<RankRow[]> }>();
export function getRanking(db: SupabaseClient, board: GameKey | 'total' | 'typing', mode: string | null, lang: string, fresh = false): Promise<RankRow[]> {
  const key = `${board}|${mode}|${lang}`;
  const hit = memo.get(key);
  if (!fresh && hit && Date.now() - hit.at < 2500) return hit.rows;
  const rows = board === 'typing' ? typing(db, mode, lang) : games(db, board);
  memo.set(key, { at: Date.now(), rows });
  rows.catch(() => memo.delete(key));
  return rows;
}
