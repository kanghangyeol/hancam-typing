import type { MissionState } from './missions';

export type Me = { id?: string; name: string; avatar_id: string; level?: number; coins?: number; profile_photo_url?: string | null };
export type Saved = { student: Me | null; total?: number; missions?: MissionState[] };
const KEY = 'hancam-me';

/** 이 탭에서 마지막으로 확인한 학생. 화면을 옮길 때 서버 답을 기다리지 않고 바로 보여주는 데 씁니다. */
export function rememberMe(next: Saved | null) {
  try {
    if (next?.student) sessionStorage.setItem(KEY, JSON.stringify({ ...readMe(), ...next }));
    else sessionStorage.removeItem(KEY);
  } catch { /* 저장 공간을 못 쓰면 매번 서버에 물어봅니다 */ }
}
/** 이 탭에서 확인해 둔 로그인 정보 */
export function readMe(): Saved | null {
  try { return JSON.parse(sessionStorage.getItem(KEY) ?? 'null') as Saved | null; } catch { return null; }
}
