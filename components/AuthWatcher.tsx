"use client";
import { useEffect, useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { rememberMe } from '@/lib/me';
import { POLICY } from '@/lib/policy';

/** 미사용 10분 자동 로그아웃. 로그인 상태일 때만 동작합니다. */
export function AuthWatcher() {
  const router = useRouter();
  const pathname = usePathname();
  const loggedIn = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (pathname.startsWith('/admin')) return;
    fetch('/api/auth/me')
      .then((r) => r.json())
      .then((d: { student?: unknown }) => { loggedIn.current = Boolean(d.student); })
      .catch(() => {});
  }, [pathname]);

  useEffect(() => {
    let lastReset = 0;
    const reset = () => {
      // 마우스 이동만으로도 미사용 타이머가 풀리게 하되, 과도한 재설정은 막습니다.
      const now = Date.now();
      if (now - lastReset < 30_000 && timer.current) return;
      lastReset = now;
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(async () => {
        if (!loggedIn.current) return;
        loggedIn.current = false;
        await fetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
        localStorage.removeItem('hancam-guest'); rememberMe(null);
        router.push('/?timeout=1');
      }, POLICY.autoLogoutMinutes * 60 * 1000);
    };
    const events = ['pointerdown', 'pointermove', 'keydown', 'touchstart'] as const;
    events.forEach((e) => window.addEventListener(e, reset));
    reset();
    return () => {
      events.forEach((e) => window.removeEventListener(e, reset));
      if (timer.current) clearTimeout(timer.current);
    };
  }, [router]);

  return null;
}

export async function logoutAndGo(router: { push: (href: string) => void }) {
  await fetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
  localStorage.removeItem('hancam-guest'); rememberMe(null);
  router.push('/');
}
