"use client";
import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Stage } from '@/components/Stage';
import { useLang } from '@/components/LanguageProvider';
import { UI_ASSETS } from '@/lib/games';
import { AvatarImage } from '@/components/Sprite';
import { errorText } from '@/lib/i18n';

type Student = { id: string; class_id: string | null; name: string; avatar_id: string; level: number };
type ClassRow = { id: string; name: string };

export default function LoginPage() {
  const { t } = useLang();
  const router = useRouter();
  const [students, setStudents] = useState<Student[] | null>(null);
  const [classes, setClasses] = useState<ClassRow[]>([]);
  const [classId, setClassId] = useState('');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<Student | null>(null);
  const [pin, setPin] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch('/api/classes')
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { classes?: ClassRow[] } | null) => { if (d?.classes) setClasses(d.classes); })
      .catch(() => {});
    fetch('/api/students')
      .then(async (r) => {
        if (!r.ok) throw new Error('api');
        const data = (await r.json()) as { students: Student[] };
        setStudents(data.students);
      })
      .catch(() => setStudents([]));
  }, []);

  const visible = useMemo(() => (students ?? []).filter((s) =>
    (!classId || s.class_id === classId) &&
    (!query || s.name.toLowerCase().includes(query.toLowerCase()))), [students, classId, query]);

  const submit = async () => {
    if (submitting) return;
    if (!selected) { setMessage(t.errSelectStudent); return; }
    if (!/^\d{4}$/.test(pin)) { setMessage(t.errPinFormat); return; }
    setSubmitting(true);
    const res = await fetch('/api/auth/login', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ studentId: selected.id, pin }),
    }).catch(() => null);
    if (res?.ok) {
      localStorage.removeItem('hancam-guest');
      router.push('/home');
      return;
    }
    setSubmitting(false);
    setPin('');
    const data = res ? (await res.json().catch(() => ({}))) as { code?: string } : {};
    setMessage(errorText(t, data.code, res?.status ?? 0));
  };

  return (
    <Stage bg={UI_ASSETS.pinEntry}>
      <div className="h-full flex flex-col items-center [justify-content:safe_center] gap-[1.5cqh] px-[12%] overflow-hidden py-[0.5cqh]">
        <h2 className="title-pill center-box font-black text-[4.2cqh] leading-tight">{t.returning}</h2>
        <div className="flex flex-wrap items-center [justify-content:safe_center] gap-2 w-full">
          <button onClick={() => setClassId('')} className={`game-btn ${!classId ? 'primary' : ''}`}>{t.allClasses}</button>
          {classes.map((c) => (
            <button key={c.id} onClick={() => setClassId(c.id)}
              className={`game-btn ${classId === c.id ? 'primary' : ''}`}>{c.name}</button>
          ))}
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t.searchName} aria-label={t.searchName}
            className="panel center-box px-4 py-2 font-bold outline-none" />
        </div>
        {students === null ? (
          <p className="panel center-box px-6 py-3 font-bold">{t.loading}</p>
        ) : students.length === 0 ? (
          <p className="panel center-box px-6 py-3 font-bold">{t.errNoStudents}</p>
        ) : (
          <div className="grid grid-cols-4 gap-2 w-full max-h-[36cqh] overflow-auto pr-1">
            {visible.map((s) => (
              <button key={s.id} onClick={() => setSelected(s)}
                className={`game-btn flex-col gap-[0.4cqh] min-h-[13cqh] py-2 text-[2.4cqh] leading-tight ${selected?.id === s.id ? 'primary' : ''}`}>
                <AvatarImage id={s.avatar_id} className="w-12 h-12 text-3xl" />{s.name}
              </button>
            ))}
          </div>
        )}
        {selected && (
          <div className="flex items-center gap-2">
            <input value={pin} inputMode="numeric" maxLength={4} placeholder={t.pin} aria-label={t.pin} type="password" autoComplete="off" autoFocus
              onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
              onKeyDown={(e) => { if (e.key === 'Enter') void submit(); }}
              className="panel center-box w-56 min-h-[6.8cqh] py-2 text-[2.8cqh] font-bold outline-none tracking-[.5em]" />
            <button onClick={submit} disabled={submitting} className="game-btn primary w-40 min-h-[6.8cqh] text-[2.8cqh] disabled:opacity-60">{t.login}</button>
          </div>
        )}
        {message && <p className="center-box panel px-4 py-1 font-bold">{message}</p>}
      </div>
    </Stage>
  );
}
