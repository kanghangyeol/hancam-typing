"use client";
import { useCallback, useEffect, useMemo, useState } from 'react';
import { SPRITE, Sprite, AvatarImage } from '@/components/Sprite';
import { UI_ASSETS } from '@/lib/games';
import { GAMES, type GameKey } from '@/lib/games';

/** 운영자 화면 (교사 전용, 한국어). ADMIN_PASSWORD 환경변수가 필요합니다. */
type Student = {
  id: string; class_id: string | null; name: string; avatar_id: string;
  level: number; coins: number; is_active: boolean; created_at: string; last_login_at: string | null;
};
type ClassRow = { id: string; name: string; sort_order: number };
type Score = {
  id: string; student_name: string; game_key: string; score: number;
  correct_count: number; max_combo: number; is_hidden: boolean; created_at: string;
};
type AuditLog = { id: string; action: string; target_type: string | null; created_at: string };
type Overview = { students: Student[]; classes: ClassRow[]; scores: Score[]; auditLogs: AuditLog[] };

export default function AdminPage() {
  const [password, setPassword] = useState('');
  const [data, setData] = useState<Overview | null>(null);
  const [message, setMessage] = useState('');
  const [notConfigured, setNotConfigured] = useState(false);
  const [query, setQuery] = useState('');
  const [classFilter, setClassFilter] = useState('');
  const [newClassName, setNewClassName] = useState('');

  const load = useCallback(async () => {
    const res = await fetch('/api/admin').catch(() => null);
    if (!res) { setMessage('서버에 연결할 수 없습니다.'); return; }
    if (res.status === 503) { setNotConfigured(true); return; }
    if (res.status === 401) { setData(null); return; }
    if (res.ok) setData((await res.json()) as Overview);
  }, []);
  useEffect(() => { void load(); }, [load]);

  const login = async () => {
    const res = await fetch('/api/admin/login', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    }).catch(() => null);
    if (res?.ok) { setMessage(''); void load(); return; }
    if (res?.status === 503) { setNotConfigured(true); return; }
    setMessage('비밀번호가 맞지 않습니다.');
  };

  const act = async (body: Record<string, unknown>, confirmText?: string) => {
    if (confirmText && !window.confirm(confirmText)) return;
    const res = await fetch('/api/admin', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }).catch(() => null);
    if (res?.ok) { setMessage('처리했습니다.'); void load(); return; }
    const dataErr = res ? (await res.json().catch(() => ({}))) as { error?: string } : {};
    setMessage(dataErr.error ?? '처리하지 못했습니다.');
  };

  const students = useMemo(() => (data?.students ?? []).filter((s) =>
    (!classFilter || s.class_id === classFilter) &&
    (!query || s.name.toLowerCase().includes(query.toLowerCase()))), [data, classFilter, query]);
  const className = (id: string | null) => data?.classes.find((c) => c.id === id)?.name ?? '반 없음';

  if (notConfigured) {
    return (
      <main className="min-h-screen flex items-center justify-center p-6 bg-cover bg-center" style={{ backgroundImage: `linear-gradient(rgba(13,43,69,.72), rgba(13,43,69,.72)), url(${UI_ASSETS.base})` }}>
        <div className="panel text-black max-w-lg w-full p-6 space-y-3">
          <h1 className="text-2xl font-black">운영자 화면 설정 필요</h1>
          <p className="font-bold">
            ADMIN_PASSWORD 환경변수가 설정되지 않았습니다.
            Vercel 프로젝트 Settings → Environment Variables에 ADMIN_PASSWORD를 추가하고 다시 배포해 주세요.
          </p>
        </div>
      </main>
    );
  }

  if (!data) {
    return (
      <main className="min-h-screen flex items-center justify-center p-6 bg-cover bg-center" style={{ backgroundImage: `linear-gradient(rgba(13,43,69,.72), rgba(13,43,69,.72)), url(${UI_ASSETS.base})` }}>
        <div className="panel max-w-md w-full p-6 space-y-3">
          <div className="center-box"><Sprite src={SPRITE.logo} fallback="한캄타자연습" className="h-14 w-auto" /></div>
          <h1 className="text-2xl font-black text-center">운영자 로그인</h1>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') void login(); }}
            placeholder="운영자 비밀번호" aria-label="운영자 비밀번호" autoFocus
            className="panel center-box w-full py-3 text-xl font-bold outline-none" />
          {message && <p className="center-box font-bold text-red-600">{message}</p>}
          <button onClick={login} className="game-btn primary w-full text-xl">들어가기</button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen p-4 bg-cover bg-center bg-fixed" style={{ backgroundImage: `linear-gradient(rgba(13,43,69,.72), rgba(13,43,69,.72)), url(${UI_ASSETS.base})` }}>
      <div className="max-w-6xl mx-auto space-y-4">
        <header className="panel p-4 flex flex-wrap items-center justify-between gap-3">
          <h1 className="flex items-center gap-3"><Sprite src={SPRITE.logo} fallback="한캄타자연습" className="h-10 w-auto" /><span className="text-2xl font-black">운영자</span></h1>
          <span className="font-bold">
            학생 {data.students.filter((s) => s.is_active).length}명 · 반 {data.classes.length}개 · 최근 점수 {data.scores.length}건
          </span>
          <button className="game-btn" onClick={async () => {
            await fetch('/api/admin/logout', { method: 'POST' }).catch(() => {});
            setData(null);
          }}>로그아웃</button>
        </header>
        {message && <p className="panel px-4 py-2 font-bold">{message}</p>}

        <section className="panel p-4 space-y-3">
          <h2 className="text-xl font-black">학생 관리</h2>
          <div className="flex flex-wrap gap-2">
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="이름 검색" aria-label="이름 검색"
              className="panel px-3 py-2 font-bold outline-none" />
            <select value={classFilter} aria-label="반 필터" onChange={(e) => setClassFilter(e.target.value)}
              className="panel px-3 py-2 font-bold outline-none">
              <option value="">모든 반</option>
              {data.classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div className="overflow-auto">
            <table className="w-full text-left font-bold">
              <thead><tr className="border-b-2 border-black/20">
                <th className="py-1">학생</th><th>반</th><th>레벨/코인</th><th>상태</th><th>관리</th>
              </tr></thead>
              <tbody>
                {students.map((s) => (
                  <tr key={s.id} className={`border-b border-black/10 ${s.is_active ? '' : 'opacity-50'}`}>
                    <td className="py-2"><span className="flex items-center gap-2"><AvatarImage id={s.avatar_id} className="w-9 h-9" />{s.name}</span></td>
                    <td>
                      <select value={s.class_id ?? ''} aria-label={`${s.name} 반 이동`} className="panel px-2 py-1 outline-none"
                        onChange={(e) => void act({ action: 'moveClass', studentId: s.id, classId: e.target.value || null })}>
                        <option value="">반 없음</option>
                        {data.classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                      </select>
                      <span className="sr-only">{className(s.class_id)}</span>
                    </td>
                    <td><span className="flex items-center gap-1">Lv.{s.level} · <Sprite src={SPRITE.coin} fallback="🪙" className="w-5 h-5" />{s.coins}</span></td>
                    <td>{s.is_active ? '활성' : '비활성'}</td>
                    <td className="py-2">
                      <div className="flex flex-wrap gap-1">
                        <button className="game-btn compact" onClick={() => {
                          const pin = window.prompt(`${s.name} 학생의 새 PIN(숫자 4자리)`);
                          if (pin) void act({ action: 'resetPin', studentId: s.id, pin });
                        }}>PIN 초기화</button>
                        <button className="game-btn compact"
                          onClick={() => void act({ action: 'setActive', studentId: s.id, active: !s.is_active })}>
                          {s.is_active ? '비활성화' : '다시 활성화'}
                        </button>
                        <button className="game-btn compact"
                          onClick={() => void act({ action: 'deleteStudent', studentId: s.id },
                            `${s.name} 학생을 삭제(소프트)할까요? 기록은 남고 명단에서 사라집니다.`)}>
                          삭제
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {students.length === 0 && <p className="center-box py-4 font-bold">학생이 없습니다.</p>}
          </div>
        </section>

        <section className="panel p-4 space-y-3">
          <h2 className="text-xl font-black">반 관리</h2>
          <div className="flex flex-wrap gap-2">
            {data.classes.map((c) => (
              <span key={c.id} className="panel px-3 py-2 font-bold flex items-center gap-2">
                {c.name}
                <button className="underline" onClick={() => {
                  const name = window.prompt('새 반 이름', c.name);
                  if (name) void act({ action: 'renameClass', classId: c.id, name });
                }}>이름 변경</button>
                <button className="underline text-red-600"
                  onClick={() => void act({ action: 'deleteClass', classId: c.id },
                    `${c.name}을 삭제할까요? 학생들은 반 없음이 됩니다.`)}>삭제</button>
              </span>
            ))}
          </div>
          <div className="flex gap-2">
            <input value={newClassName} onChange={(e) => setNewClassName(e.target.value)}
              placeholder="새 반 이름 (예: 4반)" aria-label="새 반 이름" className="panel px-3 py-2 font-bold outline-none" />
            <button className="game-btn primary" onClick={() => {
              if (newClassName.trim()) { void act({ action: 'createClass', name: newClassName }); setNewClassName(''); }
            }}>반 추가</button>
          </div>
        </section>

        <section className="panel p-4 space-y-3">
          <h2 className="text-xl font-black">랭킹 관리 (최근 점수)</h2>
          <div className="overflow-auto max-h-[50vh]">
            <table className="w-full text-left font-bold">
              <thead><tr className="border-b-2 border-black/20">
                <th className="py-1">학생</th><th>게임</th><th>점수</th><th>정답/콤보</th><th>날짜</th><th>관리</th>
              </tr></thead>
              <tbody>
                {data.scores.map((s) => (
                  <tr key={s.id} className={`border-b border-black/10 ${s.is_hidden ? 'opacity-50' : ''}`}>
                    <td className="py-2">{s.student_name}</td>
                    <td>{GAMES[s.game_key as GameKey]?.name.ko ?? s.game_key}</td>
                    <td>{s.score}{s.is_hidden ? ' (숨김)' : ''}</td>
                    <td>{s.correct_count} / ×{s.max_combo}</td>
                    <td>{new Date(s.created_at).toLocaleString('ko-KR')}</td>
                    <td className="py-2">
                      <div className="flex gap-1">
                        <button className="game-btn compact"
                          onClick={() => void act({ action: 'setScoreHidden', scoreId: s.id, hidden: !s.is_hidden })}>
                          {s.is_hidden ? '다시 보이기' : '숨기기'}
                        </button>
                        <button className="game-btn compact"
                          onClick={() => void act({ action: 'deleteScore', scoreId: s.id }, '이 점수를 삭제할까요?')}>
                          삭제
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {data.scores.length === 0 && <p className="center-box py-4 font-bold">아직 점수가 없습니다.</p>}
          </div>
        </section>

        <section className="panel p-4 space-y-2">
          <h2 className="text-xl font-black">감사 로그</h2>
          <ul className="font-bold space-y-1">
            {data.auditLogs.map((log) => (
              <li key={log.id} className="flex justify-between border-b border-black/10 py-1">
                <span>{log.action} {log.target_type ?? ''}</span>
                <span>{new Date(log.created_at).toLocaleString('ko-KR')}</span>
              </li>
            ))}
            {data.auditLogs.length === 0 && <li>기록이 없습니다.</li>}
          </ul>
        </section>
      </div>
    </main>
  );
}
