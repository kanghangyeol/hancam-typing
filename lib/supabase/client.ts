import type { SupabaseClient } from '@supabase/supabase-js';

let cached: Promise<SupabaseClient> | null = null;

/** 브라우저용 anon 클라이언트. 실시간 순위를 볼 때만 내려받습니다. 환경변수가 없으면 null을 반환합니다. */
export async function getBrowserSupabase(): Promise<SupabaseClient | null> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return null;
  cached ??= import('@supabase/supabase-js').then(({ createClient }) => createClient(url, anonKey))
    .catch((e) => { cached = null; throw e; });
  return cached;
}
