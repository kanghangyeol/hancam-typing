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

  const step = (n: number, text: string) => (
    <span className="flex items-center gap-[0.5cqw] font-black text-[#5a4632] text-[2.3cqh] whitespace-nowrap"><span className="step-no">{n}</span>{text}</span>
  );

  return (
    <Stage bg={UI_ASSETS.characterSelection}>
      <div className="relative h-full">
        {/* ① 이름: 배경 명패 칸 */}
        <input autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder={`1. ${t.stepName}`} aria-label={t.name} maxLength={20}
          className="search-input absolute left-1/2 top-[17.7%] -translate-x-1/2 -translate-y-1/2 w-[31%] h-[6.6%] bg-transparent outline-none text-center font-black text-[#5a4632] text-[3cqh]" />
        <span aria-hidden className="absolute bg-[#a58c99]" style={{ left: '18%', top: '21.8%', width: '13%', height: '4%' }} />
        {/* 왼쪽 ② 반 ③ 캐릭터 / 오른쪽 ④ 비밀번호 */}
        <div className="absolute left-1/2 top-[50.6%] -translate-x-1/2 -translate-y-1/2 w-[66%] h-[54.4%] bg-[#a58c99] rounded-[1.4cqh] flex items-stretch justify-center gap-[1cqw] px-[0.8cqw] py-[0.6cqh]">
          <div className="panel flex-1 min-w-0 flex flex-col gap-[1cqh] px-[1cqw] py-[0.8cqh]">
            {classes.length > 0 && (
              <div className="flex items-center gap-[0.6cqw]">
                {step(2, t.stepClass)}
                <span className="flex flex-1 justify-end gap-[0.5cqw]">
                  {classes.map((c) => (
                    <button key={c.id} onClick={() => setClassId(c.id)} aria-pressed={classId === c.id}
                      className={`game-btn compact min-w-[6.6cqw] h-[5.2cqh] ${classId === c.id ? 'primary' : ''} text-[2.2cqh]`}>{c.name}</button>
                  ))}
                </span>
              </div>
            )}
            {step(classes.length > 0 ? 3 : 2, t.stepAvatar)}
            <AvatarPicker value={avatar} onPick={setAvatar} />
          </div>
          <PinPad title={step(classes.length > 0 ? 4 : 3, t.stepPin)} value={pin} onChange={setPin} onSubmit={() => void submit()} submitLabel={t.signup} />
        </div>
        {message && <p className="notice-pill absolute left-1/2 top-[76.6%] -translate-x-1/2 -translate-y-1/2 font-black text-[2.4cqh] whitespace-nowrap z-30">{message}</p>}
        {/* 배경 노란 버튼 칸 = 가입하기 */}
        <button onClick={submit} disabled={submitting} className="slot-btn font-black text-[#5a3200] text-[3.8cqh] disabled:opacity-60"
          style={{ left: '50%', top: '85.4%', width: '27%', height: '9.6%' }}>{t.signup}</button>
      </div>
    </Stage>
  );
}
