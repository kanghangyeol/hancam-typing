"use client";
import { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { readMe, rememberMe } from '@/lib/me';
import type { Me } from '@/lib/me-store';
import { call, flushRecords, serverLogout, settleLogout } from '@/lib/net';
import { POLICY } from '@/lib/policy';
import { endStudent, flushSettings } from '@/lib/settings';

/** 미사용 10분 자동 로그아웃. 로그인 상태일 때만 동작합니다. */
export function AuthWatcher() {
  const router = useRouter();
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let lastReset = 0;
    const reset = () => {
      // 마우스 이동만으로도 미사용 타이머가 풀리게 하되, 과도한 재설정은 막습니다.
      const now = Date.now();
      if (now - lastReset < 30_000 && timer.current) return;
      lastReset = now;
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(async () => {
        timer.current = null;
        // 화면을 옮길 때마다 묻지 않고, 쉬는 시간이 다 됐을 때만 로그인했는지 확인합니다
        if (window.location.pathname.startsWith('/admin')) return;
        if (!readMe()?.student) {
          const d = (await fetch('/api/auth/me').then((r) => r.json()).catch(() => ({}))) as { student?: unknown };
          if (!d.student) return;
        }
        await logout();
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

  // 인터넷이 끊겨 못 보낸 기록은 다시 이어지면 보냅니다
  useEffect(() => {
    // 새 탭이나 새로고침으로 바로 연 화면에서도 누구의 기록인지 알아 둡니다(첫 화면은 스스로 확인합니다)
    const who = async () => {
      if (readMe()?.student || /^\/($|admin|login|signup)/.test(window.location.pathname) || !(await settleLogout())) return;
      const r = await call('/api/auth/me', { cache: 'no-store' }, { tries: 3 });
      const d = (r?.ok ? await r.json().catch(() => null) : null) as { student?: Me | null } | null;
      if (d?.student && !readMe()?.student && !localStorage.getItem('hancam-leaving')) rememberMe({ student: d.student });
    };
    void who();
    const go = () => { void flushRecords(); void flushSettings(); };
    const first = setTimeout(go, 3000);
    const id = setInterval(go, 20_000);
    window.addEventListener('online', go);
    return () => { clearTimeout(first); clearInterval(id); window.removeEventListener('online', go); };
  }, []);

  return null;
}

async function logout() {
  localStorage.removeItem('hancam-guest');
  // 방금 바꾼 설정을 계정에 남기고(끊겨 있으면 다음에 로그인할 때 보냅니다), 이 컴퓨터 설정으로 되돌립니다
  await flushSettings(4000).catch(() => {});
  rememberMe(null);
  endStudent();
  await serverLogout();
}

export async function logoutAndGo(router: { push: (href: string) => void }) {
  await logout();
  router.push('/');
}
