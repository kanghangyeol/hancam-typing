"use client";
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Stage } from '@/components/Stage';
import { useLang } from '@/components/LanguageProvider';
import { AvatarPicker } from '@/components/AvatarPicker';
import { UI_ASSETS } from '@/lib/games';
import { errorText } from '@/lib/i18n';

type ClassRow = { id: string; name: string };

export default function SignupPage() {
  const { t } = useLang();
  const router = useRouter();
  const [name, setName] = useState('');
  const [classes, setClasses] = useState<ClassRow[]>([]);
  const [classId, setClassId] = useState('');
  const [avatar, setAvatar] = useState('monkey');
  const [pin, setPin] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch('/api/classes')
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { classes?: ClassRow[] } | null) => {
        if (d?.classes?.length) { setClasses(d.classes); setClassId(d.classes[0].id); }
      })
      .catch(() => {});
  }, []);

  const submit = async () => {
    if (submitting) return;
    if (!name.trim()) { setMessage(t.errName); return; }
    if (!/^\d{4}$/.test(pin)) { setMessage(t.errPinFormat); return; }
    setSubmitting(true);
    const res = await fetch('/api/students', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, classId: classId || null, avatarId: avatar, pin }),
    }).catch(() => null);
    if (res?.ok) {
      localStorage.removeItem('hancam-guest');
      router.push('/home');
      return;
    }
    setSubmitting(false);
    const data = res ? (await res.json().catch(() => ({}))) as { code?: string } : {};
    setMessage(errorText(t, data.code, res?.status ?? 0));
  };

  return (
    <Stage bg={UI_ASSETS.characterSelection}>
      <div className="h-full flex flex-col items-center [justify-content:safe_center] gap-[1.4cqh] px-[17%] overflow-hidden py-[0.5cqh]">
        <h2 className="title-pill center-box font-black text-[4.2cqh] leading-tight">{t.firstTime}</h2>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder={t.name} aria-label={t.name}
          className="panel center-box w-full min-h-[6.4cqh] py-2 text-[2.8cqh] font-bold outline-none" />
        {classes.length > 0 && (
          <div className="flex flex-wrap [justify-content:safe_center] gap-2">
            {classes.map((c) => (
              <button key={c.id} onClick={() => setClassId(c.id)}
                aria-pressed={classId === c.id} className={`game-btn ${classId === c.id ? 'primary' : ''}`}>{c.name}</button>
            ))}
          </div>
        )}
        <AvatarPicker value={avatar} onPick={setAvatar} />
        <input value={pin} inputMode="numeric" maxLength={4} placeholder={t.pin} aria-label={t.pin} type="password" autoComplete="off"
          onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
          className="panel center-box w-full min-h-[6.4cqh] py-2 text-[2.8cqh] font-bold outline-none tracking-[.5em]" />
        {message && <p className="center-box panel px-4 py-1 font-bold">{message}</p>}
        <button onClick={submit} disabled={submitting} className="game-btn primary w-full min-h-[7.4cqh] text-[3cqh] disabled:opacity-60">{t.signup}</button>
      </div>
    </Stage>
  );
}
