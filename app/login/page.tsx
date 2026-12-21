"use client";
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Stage } from '@/components/Stage';
import { useLang } from '@/components/LanguageProvider';
import { UI_ASSETS } from '@/lib/games';

type Student = { id: string; name: string; avatar_id: string; level: number };
const DEMO: Student[] = ['Sophea', 'Dara', 'Malis', 'Vannak', 'Chanthou', 'Rithy']
  .map((name, i) => ({ id: `demo-${i}`, name, avatar_id: ['🐵', '🐘', '🌸', '⚽', '🦋', '🐢'][i], level: 1 }));

export default function LoginPage() {
  const { t } = useLang();
  const router = useRouter();
  const [students, setStudents] = useState<Student[]>(DEMO);
  const [selected, setSelected] = useState<Student | null>(null);
  const [pin, setPin] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetch('/api/students').then(async (r) => {
      if (!r.ok) return;
      const data = (await r.json()) as { students: Student[] };
      if (data.students.length) setStudents(data.students);
    }).catch(() => {});
  }, []);

  const submit = async () => {
    if (!selected) return;
    const res = await fetch('/api/auth/login', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ studentId: selected.id, pin }),
    }).catch(() => null);
    if (res?.ok) { router.push('/home'); return; }
    const data = res ? (await res.json().catch(() => ({}))) as { error?: string } : {};
    setMessage(data.error ?? t.demoNotice);
  };

  return (
    <Stage bg={UI_ASSETS.pinEntry}>
      <div className="h-full flex flex-col items-center justify-center gap-3 px-[18%]">
        <h2 className="center-box title-shadow text-white font-black text-[clamp(22px,3.4vw,40px)]">{t.returning}</h2>
        <div className="grid grid-cols-3 gap-3 w-full">
          {students.map((s) => (
            <button key={s.id} onClick={() => setSelected(s)}
              className={`game-btn flex-col py-3 ${selected?.id === s.id ? 'primary' : ''}`}>
              <span className="text-3xl">{s.avatar_id}</span>{s.name}
            </button>
          ))}
        </div>
        {selected && (
          <>
            <input value={pin} inputMode="numeric" maxLength={4} placeholder={t.pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
              className="panel center-box w-64 py-3 text-2xl font-bold outline-none tracking-[.5em]" />
            <button onClick={submit} className="game-btn primary w-64 text-2xl">{t.login}</button>
          </>
        )}
        {message && <p className="center-box panel px-4 py-1 font-bold">{message}</p>}
      </div>
    </Stage>
  );
}
