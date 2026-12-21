"use client";
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Stage } from '@/components/Stage';
import { useLang } from '@/components/LanguageProvider';
import { AVATARS, UI_ASSETS } from '@/lib/games';

export default function SignupPage() {
  const { t } = useLang();
  const router = useRouter();
  const [name, setName] = useState('');
  const [avatar, setAvatar] = useState(AVATARS[0]);
  const [pin, setPin] = useState('');
  const [message, setMessage] = useState('');

  const submit = async () => {
    const res = await fetch('/api/students', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, avatarId: avatar, pin }),
    }).catch(() => null);
    if (res?.ok) { router.push('/home'); return; }
    const data = res ? (await res.json().catch(() => ({}))) as { error?: string } : {};
    setMessage(data.error ?? t.demoNotice);
  };

  return (
    <Stage bg={UI_ASSETS.characterSelection}>
      <div className="h-full flex flex-col items-center justify-center gap-3 px-[24%]">
        <h2 className="center-box title-shadow text-white font-black text-[clamp(22px,3.4vw,40px)]">{t.firstTime}</h2>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder={t.name}
          className="panel center-box w-full py-3 text-2xl font-bold outline-none" />
        <div className="panel flex flex-wrap justify-center gap-2 p-3">
          {AVATARS.map((a) => (
            <button key={a} onClick={() => setAvatar(a)}
              className={`center-box w-12 h-12 rounded-full text-2xl border-4 ${avatar === a ? 'border-orange-500 bg-yellow-200' : 'border-transparent bg-white/70'}`}>{a}</button>
          ))}
        </div>
        <input value={pin} inputMode="numeric" maxLength={4} placeholder={t.pin}
          onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
          className="panel center-box w-full py-3 text-2xl font-bold outline-none tracking-[.5em]" />
        {message && <p className="center-box panel px-4 py-1 font-bold">{message}</p>}
        <button onClick={submit} className="game-btn primary w-full text-2xl">{t.signup}</button>
      </div>
    </Stage>
  );
}
