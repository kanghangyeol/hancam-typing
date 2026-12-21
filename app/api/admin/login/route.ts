import { createHash, timingSafeEqual } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { setAdminSession } from '@/lib/session';

/** 운영자 로그인: ADMIN_PASSWORD 환경변수와 비교합니다. */
export async function POST(request: NextRequest) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) {
    return NextResponse.json(
      { error: 'ADMIN_PASSWORD 환경변수가 설정되지 않았습니다. Vercel 프로젝트 설정에서 추가해 주세요.', code: 'admin_not_configured' },
      { status: 503 },
    );
  }
  const body = (await request.json().catch(() => ({}))) as { password?: string };
  const a = createHash('sha256').update(body.password ?? '').digest();
  const b = createHash('sha256').update(expected).digest();
  if (!timingSafeEqual(a, b)) {
    return NextResponse.json({ error: '비밀번호가 맞지 않습니다.', code: 'admin_wrong' }, { status: 401 });
  }
  await setAdminSession();
  return NextResponse.json({ ok: true });
}
