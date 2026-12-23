-- ============================================================
-- 순위를 빠르게 (2026-12-24)
-- 학생마다 가장 좋은 기록 한 줄만 데이터베이스에서 골라 보냅니다.
-- 이 파일이 없어도 사이트는 돌아가지만, 기록이 쌓일수록 순위가 느려집니다.
-- Supabase 대시보드 > SQL Editor 에 붙여 넣고 Run 하면 됩니다. 여러 번 실행해도 안전합니다.
-- ============================================================

-- 게임: 학생·게임마다 최고 기록 (점수 높은 순, 같으면 짧게 걸린 순, 그다음 먼저 세운 순)
create index if not exists game_scores_best_idx
  on public.game_scores (student_id, game_key, score desc, duration_sec, created_at, id)
  where is_hidden = false;

create or replace function public.rank_game_best(p_game text, p_since timestamptz)
returns table (student_id uuid, game_key text, score int, duration_sec int, created_at timestamptz, id uuid, student_name text, avatar_id text)
language sql stable
as $$
  select b.student_id, b.game_key, b.score, b.duration_sec, b.created_at, b.id, s.name, s.avatar_id
  from (
    select distinct on (g.student_id, g.game_key) g.student_id, g.game_key, g.score, g.duration_sec, g.created_at, g.id
    from public.game_scores g
    where g.is_hidden = false and g.created_at >= p_since and (p_game is null or g.game_key = p_game)
    order by g.student_id, g.game_key, g.score desc, g.duration_sec, g.created_at, g.id
  ) b
  join public.students s on s.id = b.student_id and s.is_active = true;
$$;

-- 타자: 학생마다 가장 빠른 기록 (타수 높은 순, 같으면 정확도 높은 순)
create index if not exists typing_records_best_idx
  on public.typing_records (mode, language, student_id, wpm desc, accuracy desc, created_at, id);

create or replace function public.rank_typing_best(p_mode text, p_lang text)
returns table (student_id uuid, wpm numeric, accuracy numeric, duration_sec int, created_at timestamptz, id uuid, student_name text, avatar_id text)
language sql stable
as $$
  select b.student_id, b.wpm, b.accuracy, b.duration_sec, b.created_at, b.id, s.name, s.avatar_id
  from (
    select distinct on (t.student_id) t.student_id, t.wpm, t.accuracy, t.duration_sec, t.created_at, t.id
    from public.typing_records t
    where (p_mode is null or (t.mode = p_mode and t.language = p_lang))
    order by t.student_id, t.wpm desc, t.accuracy desc, t.created_at, t.id
  ) b
  join public.students s on s.id = b.student_id and s.is_active = true;
$$;

-- 서버(service_role)만 부를 수 있게 합니다. 브라우저 키로는 못 부릅니다.
revoke all on function public.rank_game_best(text, timestamptz) from public, anon, authenticated;
revoke all on function public.rank_typing_best(text, text) from public, anon, authenticated;
grant execute on function public.rank_game_best(text, timestamptz) to service_role;
grant execute on function public.rank_typing_best(text, text) to service_role;
