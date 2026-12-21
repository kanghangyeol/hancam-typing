import { NextResponse } from 'next/server';
import { ServerConfigError } from './supabase/server';

export function apiError(error: unknown) {
  if (error instanceof ServerConfigError) {
    return NextResponse.json({ error: error.message, code: 'server_not_configured' }, { status: 503 });
  }
  console.error(error);
  return NextResponse.json({ error: '서버 오류가 발생했습니다.' }, { status: 500 });
}

export const isUuid = (v: unknown): v is string => typeof v === 'string' && /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(v);
