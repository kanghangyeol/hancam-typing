"use client";
import { readMe } from './me-store';

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** 느리거나 끊기는 인터넷에서 끝없이 기다리지 않는 요청. 연결이 안 되거나 서버가 잠깐 아프면 tries번까지 다시 해 보고, 그래도 안 되면 null. */
export async function call(url: string, init: RequestInit = {}, { tries = 1, timeout = 12_000 } = {}): Promise<Response | null> {
  let last: Response | null = null;
  for (let i = 0; i < tries; i++) {
    if (i) await wait(800 * i);
    const stop = new AbortController();
    const timer = setTimeout(() => stop.abort(), timeout);
    try {
      last = await fetch(url, { ...init, signal: stop.signal });
      if (last.status < 500) return last;
    } catch { last = null; } finally { clearTimeout(timer); }
  }
  return last;
}
export const post = (url: string, body: unknown, opt?: { tries?: number; timeout?: number }) =>
  call(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }, opt);

/* ---------- 로그아웃: 끊긴 동안 눌러도 다음 아이가 이전 아이로 들어가지 않게 합니다 ---------- */
const LEAVING = 'hancam-leaving';
let settling: Promise<boolean> | null = null;
export async function serverLogout(): Promise<void> {
  localStorage.setItem(LEAVING, '1');
  await settleLogout();
}
/** 아직 서버에 닿지 못한 로그아웃을 마저 합니다. 끝내지 못하면 false이고, 그동안은 로그인한 것으로 보면 안 됩니다. */
export function settleLogout(): Promise<boolean> {
  if (!localStorage.getItem(LEAVING)) return Promise.resolve(true);
  settling ??= post('/api/auth/logout', {}, { tries: 2, timeout: 6000 }).then((res) => {
    if (res?.ok) localStorage.removeItem(LEAVING);
    return Boolean(res?.ok);
  }).finally(() => { settling = null; });
  return settling;
}
/** 새로 로그인하면 밀린 로그아웃은 필요 없습니다 */
export const forgetLogout = () => localStorage.removeItem(LEAVING);

/* ---------- 기록 저장: 먼저 이 컴퓨터에 보관하고, 서버가 받으면 지웁니다 ---------- */
type Pending = { id: string; url: string; body: Record<string, unknown>; student: string; at: number };
const QUEUE = 'hancam-pending';
const KEEP = 24 * 60 * 60 * 1000;
const sending = new Set<string>();

function readQueue(): Pending[] {
  try { return (JSON.parse(localStorage.getItem(QUEUE) ?? '[]') as Pending[]).filter((p) => Date.now() - p.at < KEEP); } catch { return []; }
}
function writeQueue(list: Pending[]) {
  try { localStorage.setItem(QUEUE, JSON.stringify(list.slice(-50))); } catch { /* 저장 공간을 못 쓰면 바로 보내기만 합니다 */ }
}
const drop = (id: string) => writeQueue(readQueue().filter((p) => p.id !== id));

async function deliver(p: Omit<Pending, 'at' | 'student'> & { student?: string }, tries: number): Promise<Response | null> {
  if (sending.has(p.id)) return null;
  sending.add(p.id);
  try {
    if (!(await settleLogout())) return null;
    const res = await post(p.url, { ...p.body, id: p.id, student: p.student }, { tries });
    // 409: 지금은 다른 아이가 로그인해 있으니 그 아이가 돌아올 때까지 둡니다
    if (res && res.status < 500 && res.status !== 409 && res.status !== 401) drop(p.id);
    return res;
  } finally { sending.delete(p.id); }
}

/** 기록을 보냅니다. later면 지금은 못 보냈고, 연결되면 저절로 저장됩니다. */
export async function sendRecord(url: string, body: Record<string, unknown>): Promise<{ res: Response | null; later: boolean }> {
  const id = crypto.randomUUID();
  const student = readMe()?.student?.id;
  if (student) writeQueue([...readQueue(), { id, url, body, student, at: Date.now() }]);
  const res = await deliver({ id, url, body, student }, 3);
  return { res, later: Boolean(student) && (!res || res.status >= 500) };
}

/** 밀린 기록 가운데 지금 로그인한 아이 것을 보냅니다. */
export async function flushRecords(): Promise<void> {
  const me = readMe()?.student?.id;
  if (!me || !navigator.onLine) return;
  for (const p of readQueue().filter((q) => q.student === me)) {
    const res = await deliver(p, 1);
    if (!res || res.status >= 500 || res.status === 401) return;
  }
}
