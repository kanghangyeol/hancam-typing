"use client";
import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Stage } from '@/components/Stage';
import { useLang } from '@/components/LanguageProvider';
import { UI_ASSETS } from '@/lib/games';
import { AvatarImage, SPRITE, Sprite } from '@/components/Sprite';
import { PinPad } from '@/components/PinPad';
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

  if (selected) {
    return (
      <Stage bg={UI_ASSETS.pinEntry} variant="pin" showTopBar={false}>
        <div className="relative h-full">
          <div className="absolute left-[2%] top-[3%] z-30 flex items-center gap-2">
            <button onClick={() => { setSelected(null); setPin(''); setMessage(''); }}
              className="game-btn compact text-[2.4cqh]">← {t.back}</button>
            <span className="notice-pill center-box gap-2 font-black text-[2.6cqh]">
              <AvatarImage id={selected.avatar_id} className="w-[4.6cqh] h-[4.6cqh]" />{selected.name}
            </span>
          </div>
          <PinPad variant="overlay" value={pin} onChange={setPin}
            onSubmit={() => void submit()} submitLabel={t.login} />
          {message && (
            <p className="notice-pill center-box absolute left-1/2 bottom-[2.5%] -translate-x-1/2 z-30 font-black text-[2.5cqh]">{message}</p>
          )}
        </div>
      </Stage>
    );
  }

  return (
    <Stage bg={UI_ASSETS.pinEntry} hideLogin>
      <div className="h-full flex flex-col items-center [justify-content:safe_center] gap-[1.5cqh] px-[12%] overflow-hidden py-[0.5cqh]">
        <h2 className="title-pill center-box font-black text-[4.2cqh] leading-tight">{t.returning}</h2>
        <div className="flex flex-wrap items-center [justify-content:safe_center] gap-2 w-full">
          <button onClick={() => setClassId('')} className={`game-btn ${!classId ? 'primary' : ''}`}>{t.allClasses}</button>
          {classes.map((c) => (
            <button key={c.id} onClick={() => setClassId(c.id)}
              className={`game-btn ${classId === c.id ? 'primary' : ''}`}>{c.name}</button>
          ))}
          <span className="panel center-box gap-2 px-4 py-2">
            <Sprite src={SPRITE.search} className="w-[3.4cqh] h-[3.4cqh]" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t.searchName} aria-label={t.searchName}
              className="bg-transparent font-bold outline-none w-[12cqw]" />
          </span>
        </div>
        {students === null ? (
          <p className="panel center-box px-6 py-3 font-bold">{t.loading}</p>
        ) : students.length === 0 ? (
          <p className="panel center-box px-6 py-3 font-bold">{t.errNoStudents}</p>
        ) : (
          <div className="panel grid grid-cols-4 gap-2 w-[72%] max-h-[38cqh] overflow-auto px-[1.4cqw] py-[1.2cqh]">
            {visible.map((s) => (
              <button key={s.id} onClick={() => setSelected(s)}
                className={`game-btn flex-col gap-[0.4cqh] min-h-[11cqh] py-2 text-[2.4cqh] leading-tight ${false ? 'primary' : ''}`}>
                <AvatarImage id={s.avatar_id} className="w-12 h-12 text-3xl" />{s.name}
              </button>
            ))}
          </div>
        )}
        {message && <p className="center-box panel px-4 py-1 font-bold">{message}</p>}
      </div>
    </Stage>
  );
}
