import type { SupabaseClient } from '@supabase/supabase-js';
import type { GameKey } from './games';
import { RANK_SINCE, countsForRank } from './goals';

type RankRow = { student_id: string; student_name: string; avatar_id: string; score: number; at?: string; games?: number; sec?: number; accuracy?: number };
type Raw = { id?: string; created_at?: string; student_id: string; score?: number; game_key?: string; wpm?: number; accuracy?: number; duration_sec: number; students: { name: string; avatar_id: string } | null };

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

/** 데이터베이스에 순위 함수(supabase/2026-12-24-rankings.sql)가 아직 없으면 잠시 예전 방식으로 읽습니다 */
let noFunctionsUntil = 0;
const missing = (e: unknown) => ['PGRST202', '42883'].includes((e as { code?: string })?.code ?? '');

/** 학생마다 가장 좋은 기록 한 줄씩만 받습니다. 함수가 없으면 null */
async function best(db: SupabaseClient, fn: string, args: Record<string, unknown>, keys: string[]): Promise<Raw[] | null> {
  if (Date.now() < noFunctionsUntil) return null;
  try {
    const rows = await pages((a, b) => keys.reduce((q, k) => q.order(k), db.rpc(fn, args)).range(a, b));
    return (rows as unknown as (Raw & { student_name: string; avatar_id: string })[])
      .map(({ student_name, avatar_id, ...r }) => ({ ...r, students: { name: student_name, avatar_id } }));
  } catch (e) {
    if (!missing(e)) throw e;
    noFunctionsUntil = Date.now() + 5 * 60_000;
    return null;
  }
}
const byOrder = (keys: [keyof Raw, 1 | -1][]) => (a: Raw, b: Raw) => {
  for (const [k, dir] of keys) {
    const x = a[k] as number | string; const y = b[k] as number | string;
    if (x !== y) return (typeof x === 'number' && typeof y === 'number' ? x - y : String(x) < String(y) ? -1 : 1) * dir;
  }
  return 0;
};

async function games(db: SupabaseClient, game: GameKey | 'total'): Promise<RankRow[]> {
  const fast = await best(db, 'rank_game_best', { p_game: game === 'total' ? null : game, p_since: RANK_SINCE }, ['student_id', 'game_key']);
  // 같은 점수면 짧게 걸린 쪽, 그다음 먼저 세운 쪽이 앞입니다
  const rows = fast?.map((r) => ({ ...r, score: Number(r.score) })).sort(byOrder([['score', -1], ['duration_sec', 1], ['created_at', 1], ['id', 1]])) ?? await pages((a, b) => {
    let q = db.from('game_scores').select(`student_id, game_key, score, duration_sec, created_at, ${who}`)
      .eq('is_hidden', false).eq('students.is_active', true).gte('created_at', RANK_SINCE);
    if (game !== 'total') q = q.eq('game_key', game);
    return q.order('score', { ascending: false }).order('duration_sec').order('created_at').order('id').range(a, b);
  });
  const seen = new Set<string>(); const byKid = new Map<string, RankRow>();
  for (const r of rows) {
    const id = `${r.student_id}|${r.game_key}`;
    if (seen.has(id) || !r.students || !countsForRank(r.game_key ?? '', r.created_at)) continue;
    seen.add(id);
    const kid = byKid.get(r.student_id) ?? { student_id: r.student_id, student_name: r.students.name, avatar_id: r.students.avatar_id, score: 0, games: 0 };
    kid.score += r.score ?? 0; kid.games! += 1;
    // 기록을 세운 때. 전체 순위는 게임별 최고 기록 가운데 가장 최근 것
    if (r.created_at && (!kid.at || r.created_at > kid.at)) kid.at = r.created_at;
    byKid.set(r.student_id, kid);
  }
  const list = [...byKid.values()];
  return game === 'total' ? list.sort((a, b) => b.score - a.score) : list;
}

/** 타자: 가장 빠른 타수순. mode가 있으면 그 모드·언어 안에서 */
async function typing(db: SupabaseClient, mode: string | null, lang: string): Promise<RankRow[]> {
  const fast = await best(db, 'rank_typing_best', { p_mode: mode, p_lang: lang }, ['student_id']);
  const rows = fast?.map((r) => ({ ...r, wpm: Number(r.wpm), accuracy: Number(r.accuracy) })).sort(byOrder([['wpm', -1], ['accuracy', -1], ['created_at', 1], ['id', 1]])) ?? await pages((a, b) => {
    let q = db.from('typing_records').select(`student_id, wpm, accuracy, duration_sec, created_at, ${who}`)
      .eq('students.is_active', true);
    if (mode) q = q.eq('mode', mode).eq('language', lang);
    return q.order('wpm', { ascending: false }).order('accuracy', { ascending: false }).order('created_at').order('id').range(a, b);
  });
  const seen = new Set<string>(); const out: RankRow[] = [];
  for (const r of rows) {
    if (seen.has(r.student_id) || !r.students) continue;
    seen.add(r.student_id);
    out.push({ student_id: r.student_id, student_name: r.students.name, avatar_id: r.students.avatar_id, score: Math.round(Number(r.wpm)), sec: Number(r.wpm), accuracy: Number(r.accuracy), at: r.created_at });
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
