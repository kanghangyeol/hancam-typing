-- 한캄타자연습 Supabase 스키마
-- Supabase 대시보드 > SQL Editor 에 전체를 붙여넣고 실행하세요.
-- 재실행해도 안전하도록 if not exists / drop policy if exists 를 사용했습니다.

create extension if not exists pgcrypto;

-- ============================================================
-- 반/조
-- ============================================================
create table if not exists public.classes (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,          -- 예: '1반', '2반', 'A조'
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

-- ============================================================
-- 학생
-- PIN 원문은 저장하지 않습니다. 서버(API Route)에서 해시한 값만 넣습니다.
-- ============================================================
create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  class_id uuid references public.classes(id) on delete set null,
  name text not null,
  avatar_id text not null default 'kid-01',
  pin_hash text not null,
  coins int not null default 0 check (coins >= 0),
  level int not null default 1 check (level >= 1),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  last_login_at timestamptz
);

create index if not exists students_class_idx on public.students (class_id);
create index if not exists students_name_idx on public.students (name);

-- 학생 명단 공개용 뷰 (PIN 해시는 절대 노출하지 않음)
create or replace view public.students_public as
select id, class_id, name, avatar_id, level, created_at
from public.students
where is_active = true;

-- ============================================================
-- 아바타 해금
-- ============================================================
create table if not exists public.avatar_unlocks (
  student_id uuid not null references public.students(id) on delete cascade,
  avatar_id text not null,
  unlocked_at timestamptz not null default now(),
  primary key (student_id, avatar_id)
);

-- ============================================================
-- 게임 점수 (게임별 독립 랭킹의 원본)
-- game_key: photo_quiz | archery | monkey_coconut | soccer |
--           volleyball | maze | red_light_green_light
-- ============================================================
create table if not exists public.game_scores (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  game_key text not null check (game_key in (
    'photo_quiz', 'archery', 'monkey_coconut', 'soccer',
    'volleyball', 'maze', 'red_light_green_light'
  )),
  language text not null default 'km' check (language in ('ko', 'km', 'en')),
  score int not null check (score >= 0),
  correct_count int not null default 0 check (correct_count >= 0),
  max_combo int not null default 0 check (max_combo >= 0),
  level_reached int not null default 1 check (level_reached >= 1),
  duration_sec int not null default 60 check (duration_sec > 0),
  is_hidden boolean not null default false,   -- 운영자가 숨긴 점수
  created_at timestamptz not null default now()
);

create index if not exists game_scores_rank_idx
  on public.game_scores (game_key, score desc, created_at asc)
  where is_hidden = false;
create index if not exists game_scores_student_idx
  on public.game_scores (student_id, created_at desc);

-- 게임별 랭킹 뷰 (학생별 최고 점수 1건씩)
create or replace view public.game_rankings as
select distinct on (gs.game_key, gs.student_id)
  gs.game_key,
  gs.student_id,
  s.name as student_name,
  s.avatar_id,
  s.class_id,
  gs.score,
  gs.correct_count,
  gs.max_combo,
  gs.level_reached,
  gs.created_at
from public.game_scores gs
join public.students s on s.id = gs.student_id
where gs.is_hidden = false and s.is_active = true
order by gs.game_key, gs.student_id, gs.score desc, gs.created_at asc;

-- ============================================================
-- 타자 연습 기록
-- mode: position | word | short | long | anthem
-- ============================================================
create table if not exists public.typing_records (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  mode text not null check (mode in ('position', 'word', 'short', 'long', 'anthem')),
  language text not null check (language in ('ko', 'km', 'en')),
  wpm numeric(8,2) not null default 0 check (wpm >= 0),        -- 타수
  accuracy numeric(5,2) not null default 0
    check (accuracy >= 0 and accuracy <= 100),                  -- 정확도 %
  duration_sec int not null check (duration_sec > 0),           -- 완성 시간
  created_at timestamptz not null default now()
);

create index if not exists typing_records_student_idx
  on public.typing_records (student_id, created_at desc);

-- ============================================================
-- 오늘의 미션 진행도
-- ============================================================
create table if not exists public.daily_missions (
  student_id uuid not null references public.students(id) on delete cascade,
  mission_date date not null default current_date,
  mission_key text not null,            -- 예: play_3_games, combo_10
  progress int not null default 0 check (progress >= 0),
  goal int not null check (goal > 0),
  completed_at timestamptz,
  primary key (student_id, mission_date, mission_key)
);

-- ============================================================
-- 운영자 감사 로그 (점수 숨김, PIN 초기화 등)
-- ============================================================
create table if not exists public.admin_audit_logs (
  id uuid primary key default gen_random_uuid(),
  action text not null,
  target_type text,
  target_id uuid,
  detail jsonb,
  created_at timestamptz not null default now()
);

-- ============================================================
-- RLS (행 수준 보안)
-- 원칙: 읽기 중 공개해도 되는 것만 anon 허용.
-- 쓰기(가입, PIN 검증, 점수 저장)는 서버 API Route가
-- service_role 키로 수행하므로 anon 쓰기 정책은 만들지 않습니다.
-- ============================================================
alter table public.classes enable row level security;
alter table public.students enable row level security;
alter table public.avatar_unlocks enable row level security;
alter table public.game_scores enable row level security;
alter table public.typing_records enable row level security;
alter table public.daily_missions enable row level security;
alter table public.admin_audit_logs enable row level security;

drop policy if exists classes_public_read on public.classes;
create policy classes_public_read on public.classes
  for select to anon, authenticated using (true);

drop policy if exists game_scores_public_read on public.game_scores;
create policy game_scores_public_read on public.game_scores
  for select to anon, authenticated using (is_hidden = false);

-- students / typing_records / daily_missions / avatar_unlocks /
-- admin_audit_logs 는 anon 정책이 없어 직접 접근이 막힙니다.
-- 학생 명단은 students_public 뷰, 랭킹은 game_rankings 뷰로 읽습니다.
-- Data API(anon)가 정책이 있는 테이블을 읽을 수 있도록 권한을 명시합니다.
grant select on public.classes to anon, authenticated;
grant select on public.game_scores to anon, authenticated;
grant select on public.students_public to anon, authenticated;
grant select on public.game_rankings to anon, authenticated;

-- ============================================================
-- 기본 반 데이터
-- ============================================================
insert into public.classes (name, sort_order) values
  ('1반', 1), ('2반', 2), ('3반', 3)
on conflict (name) do nothing;

-- ============================================================
-- 추가 기능용 (2026-12-21)
-- ============================================================
-- 프로필 사진 URL
alter table public.students add column if not exists profile_photo_url text;

-- 실시간 랭킹: game_scores 변경을 Realtime으로 방송합니다.
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'game_scores'
  ) then
    alter publication supabase_realtime add table public.game_scores;
  end if;
end $$;

-- 프로필 사진 Storage 버킷 (공개 읽기).
-- 아래 두 줄의 주석을 풀고 실행하거나, 대시보드 Storage에서
-- 'profile-photos' 버킷을 Public으로 만들어도 됩니다.
-- insert into storage.buckets (id, name, public) values ('profile-photos', 'profile-photos', true)
-- on conflict (id) do nothing;

-- 순위를 빠르게 하는 함수는 supabase/2026-12-24-rankings.sql 에 있습니다. 새로 만들 때 그 파일도 이어서 실행하세요.
-- 학생별 설정 칸은 supabase/2026-12-24-settings.sql 에 있습니다.
