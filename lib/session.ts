import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';

const COOKIE = 'hancam_session';

let fallbackSecret: string | null = null;
function secret(): string {
  // 고정된 기본 비밀값은 세션 위조가 가능하므로 쓰지 않습니다.
  // 환경변수가 없으면 프로세스마다 무작위 값을 써서 재시작 시 세션만 만료됩니다.
  fallbackSecret ??= randomBytes(32).toString('hex');
  return process.env.SESSION_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY || fallbackSecret;
}

const STUDENT_MAX_AGE_MS = 60 * 60 * 12 * 1000;
const ADMIN_MAX_AGE_MS = 60 * 60 * 8 * 1000;
const cookieOptions = (maxAgeSec: number) => ({
  httpOnly: true, sameSite: 'lax' as const, path: '/', maxAge: maxAgeSec,
  secure: process.env.NODE_ENV === 'production',
});
function sign(payload: string): string {
  return createHmac('sha256', secret()).update(payload).digest('hex');
}

export async function setSession(studentId: string) {
  const payload = Buffer.from(JSON.stringify({ studentId, iat: Date.now() })).toString('base64url');
  const store = await cookies();
  store.set(COOKIE, `${payload}.${sign(payload)}`, cookieOptions(60 * 60 * 12));
}

export async function getSessionStudentId(): Promise<string | null> {
  const store = await cookies();
  const raw = store.get(COOKIE)?.value;
  if (!raw) return null;
  const [payload, signature] = raw.split('.');
  if (!payload || !signature) return null;
  const expected = Buffer.from(sign(payload));
  const actual = Buffer.from(signature);
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString()) as { studentId?: string; iat?: number };
    if (!data.iat || Date.now() - data.iat > STUDENT_MAX_AGE_MS) return null;
    return data.studentId ?? null;
  } catch {
    return null;
  }
}

export async function clearSession() {
  const store = await cookies();
  store.delete(COOKIE);
}

// ---------- 운영자 세션 ----------
const ADMIN_COOKIE = 'hancam_admin';

export async function setAdminSession() {
  const payload = Buffer.from(JSON.stringify({ role: 'admin', iat: Date.now() })).toString('base64url');
  const store = await cookies();
  store.set(ADMIN_COOKIE, `${payload}.${sign(payload)}`, cookieOptions(60 * 60 * 8));
}

export async function clearAdminSession() {
  const store = await cookies();
  store.delete(ADMIN_COOKIE);
}

export async function isAdmin(): Promise<boolean> {
  const store = await cookies();
  const raw = store.get(ADMIN_COOKIE)?.value;
  if (!raw) return false;
  const [payload, signature] = raw.split('.');
  if (!payload || !signature) return false;
  const expected = Buffer.from(sign(payload));
  const actual = Buffer.from(signature);
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return false;
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString()) as { role?: string; iat?: number };
    if (!data.iat || Date.now() - data.iat > ADMIN_MAX_AGE_MS) return false;
    return data.role === 'admin';
  } catch {
    return false;
  }
}
