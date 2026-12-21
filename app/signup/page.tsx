"use client";
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Stage } from '@/components/Stage';
import { useLang } from '@/components/LanguageProvider';
import { AvatarPicker } from '@/components/AvatarPicker';
import { UI_ASSETS } from '@/lib/games';
import { errorText } from '@/lib/i18n';
import { PinPad } from '@/components/PinPad';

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
    <Stage bg={UI_ASSETS.characterSelection} hideLogin>
      <div className="h-full flex flex-col items-center [justify-content:safe_center] gap-[0.9cqh] px-[17%] overflow-hidden pt-[0.5cqh] pb-[8.5cqh]">
        <h2 className="title-pill center-box font-black text-[4.2cqh] leading-tight">{t.signupButton}</h2>
        <div className="flex items-start justify-center gap-[2.5cqw] w-full">
          <div className="flex flex-col items-center gap-[1cqh] w-[52%]">
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder={t.name} aria-label={t.name}
              className="panel center-box w-full min-h-[6.4cqh] py-2 text-[2.8cqh] font-bold outline-none" />
            {classes.length > 0 && (
              <div className="flex flex-wrap [justify-content:safe_center] gap-2">
                {classes.map((c) => (
                  <button key={c.id} onClick={() => setClassId(c.id)}
                    aria-pressed={classId === c.id} className={`game-btn compact ${classId === c.id ? 'primary' : ''} text-[2.4cqh]`}>{c.name}</button>
                ))}
              </div>
            )}
            <AvatarPicker value={avatar} onPick={setAvatar} />
          </div>
          <div className="center-box flex-col gap-[0.8cqh]">
            <span className="notice-pill center-box font-black text-[2.3cqh]">{t.pin}</span>
            <PinPad value={pin} onChange={setPin} onSubmit={() => void submit()} submitLabel={t.signup} />
          </div>
        </div>
        {message && <p className="center-box panel px-4 py-1 font-bold">{message}</p>}
        <button onClick={submit} disabled={submitting} className="game-btn primary w-[46%] min-h-[7cqh] text-[3cqh] disabled:opacity-60">{t.signup}</button>
      </div>
    </Stage>
  );
}
