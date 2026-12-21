import { NextResponse } from 'next/server';
import { ServerConfigError } from './supabase/server';

export function apiError(error: unknown) {
  if (error instanceof ServerConfigError) {
    return NextResponse.json({ error: error.message, code: 'server_not_configured' }, { status: 503 });
  }
  console.error(error);
  return NextResponse.json({ error: '서버 오류가 발생했습니다.' }, { status: 500 });
}
