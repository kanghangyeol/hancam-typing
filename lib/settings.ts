"use client";
import { readMe } from './me-store';
import { post } from './net';
import { cleanSettings, type Settings } from './settings-shape';

export type { Settings };

/** 이 컴퓨터에 저장하는 자리 */
const LOCAL = { lang: 'hancam-lang', volume: 'hancam-volume', keys: 'hancam-keys', hands: 'hancam-hands', texts: 'hancam-texts' } as const;
/** 학생이 로그인하기 전 이 컴퓨터의 설정. 로그아웃하면 되돌립니다. */
const PC = 'hancam-pc-settings';
/** 아직 서버에 못 보낸 학생별 설정 { 학생 id: 설정 } */
const SYNC = 'hancam-settings-sync';
export const SETTINGS_EVENT = 'hancam-settings';

const json = <T,>(key: string, fallback: T): T => { try { return (JSON.parse(localStorage.getItem(key) ?? 'null') as T) ?? fallback; } catch { return fallback; } };

/** 지금 이 컴퓨터에 적용된 설정 */
export function readLocal(): Settings {
  const v = localStorage.getItem(LOCAL.volume); const k = localStorage.getItem(LOCAL.keys); const h = localStorage.getItem(LOCAL.hands);
  return cleanSettings({
    lang: localStorage.getItem(LOCAL.lang) ?? undefined,
    volume: v !== null ? Number(v) : localStorage.getItem('hancam-sound') === '0' ? 0 : undefined,
    keys: k === null ? undefined : k !== '0', hands: h === null ? undefined : h !== '0',
    texts: json<Record<string, number> | undefined>(LOCAL.texts, undefined),
  });
}

/** 설정을 이 컴퓨터에 적용합니다. 없는 값은 기본값으로 돌립니다(all) 또는 그대로 둡니다. */
function writeLocal(s: Settings, all = false) {
  const put = (key: string, v: string | undefined) => { if (v !== undefined) localStorage.setItem(key, v); else if (all) localStorage.removeItem(key); };
  try {
    put(LOCAL.lang, s.lang);
    put(LOCAL.volume, s.volume === undefined ? undefined : String(s.volume));
    put(LOCAL.keys, s.keys === undefined ? undefined : s.keys ? '1' : '0');
    put(LOCAL.hands, s.hands === undefined ? undefined : s.hands ? '1' : '0');
    put(LOCAL.texts, s.texts && JSON.stringify(s.texts));
  } catch { /* 저장 공간을 못 쓰면 이번 화면에서만 바뀝니다 */ }
  window.dispatchEvent(new Event(SETTINGS_EVENT));
}

/* ---------- 서버로 보내기: 바꾸고 잠깐 뒤에 한 번만, 끊겨 있으면 이어질 때 ---------- */
let soon: ReturnType<typeof setTimeout> | null = null;
function queue(student: string) {
  const all = json<Record<string, Settings>>(SYNC, {});
  all[student] = readLocal();
  try { localStorage.setItem(SYNC, JSON.stringify(all)); } catch { /* 보내기만 합니다 */ }
  if (soon) clearTimeout(soon);
  soon = setTimeout(() => { soon = null; void flushSettings(); }, 800);
}

/** 지금 로그인한 학생의 밀린 설정을 보냅니다. */
export async function flushSettings(timeout = 8000): Promise<void> {
  const me = readMe()?.student?.id; const all = json<Record<string, Settings>>(SYNC, {});
  const mine = me && all[me];
  if (!mine || !navigator.onLine) return;
  const res = await post('/api/me/settings', { student: me, settings: mine }, { tries: 1, timeout });
  if (!res || res.status >= 500 || res.status === 401) return;
  const now = json<Record<string, Settings>>(SYNC, {});
  // 보내는 사이에 또 바뀌었으면 다음에 보냅니다
  if (JSON.stringify(now[me]) === JSON.stringify(mine)) { delete now[me]; localStorage.setItem(SYNC, JSON.stringify(now)); }
}

/** 설정 하나를 바꿉니다. 로그인한 학생이면 그 학생 계정에도 저장합니다. */
export function saveSetting(s: Settings) {
  writeLocal(s);
  const me = readMe()?.student?.id;
  if (me) queue(me);
}

/** 로그인한 순간: 이 컴퓨터 설정을 따로 두고, 학생 설정을 적용합니다. 언어는 지금 고른 언어를 그대로 씁니다. */
export function startStudent(student: string, saved: unknown) {
  if (localStorage.getItem(PC) === null) localStorage.setItem(PC, JSON.stringify(readLocal()));
  const pc = json<Settings>(PC, {});
  const unsent = json<Record<string, Settings>>(SYNC, {})[student];
  const lang = readLocal().lang;
  writeLocal({ ...pc, ...cleanSettings(saved), ...unsent, ...(lang ? { lang } : {}) }, true);
  // 계정에 저장된 것과 달라졌을 때만 보냅니다(처음 로그인, 로그인 전에 고른 언어 등)
  if (JSON.stringify(readLocal()) !== JSON.stringify(cleanSettings(saved))) queue(student);
}

/** 로그아웃한 뒤: 로그인 전 이 컴퓨터 설정으로 되돌립니다. */
export function endStudent() {
  const pc = localStorage.getItem(PC);
  if (pc === null) return;
  writeLocal(json<Settings>(PC, {}), true);
  localStorage.removeItem(PC);
}
