import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export class ServerConfigError extends Error {}

/**
 * 서버 전용 service_role 클라이언트.
 * 이 파일은 API Route에서만 import 하세요. 브라우저 번들에 들어가면 안 됩니다.
 */
export function getServerSupabase(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    throw new ServerConfigError(
      'Supabase 서버 환경변수(NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)가 설정되지 않았습니다.',
    );
  }
  return createClient(url, serviceKey, { auth: { persistSession: false } });
}
