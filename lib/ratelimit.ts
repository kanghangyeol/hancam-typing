/**
 * 간단한 인메모리 시도 제한 (PIN·운영자 비밀번호 무차별 대입 방지).
 * 서버리스 인스턴스마다 따로 세므로 완벽하지는 않지만, 4자리 PIN을
 * 초당 수십 번씩 찍어보는 공격 속도를 크게 늦춥니다.
 */
const attempts = new Map<string, { count: number; resetAt: number }>();

export function isRateLimited(key: string, max: number, windowMs: number): boolean {
  const now = Date.now();
  const row = attempts.get(key);
  if (!row || row.resetAt <= now) return false;
  return row.count >= max;
}

export function recordFailure(key: string, windowMs: number) {
  const now = Date.now();
  const row = attempts.get(key);
  if (!row || row.resetAt <= now) {
    attempts.set(key, { count: 1, resetAt: now + windowMs });
  } else {
    row.count += 1;
  }
  // 메모리 무한 증가 방지
  if (attempts.size > 5000) {
    for (const [k, v] of attempts) if (v.resetAt <= now) attempts.delete(k);
  }
}

export function clearFailures(key: string) {
  attempts.delete(key);
}

export function clientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  return forwarded?.split(',')[0]?.trim() || 'unknown';
}
