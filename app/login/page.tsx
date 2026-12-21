"use client";
import { Suspense, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Stage } from '@/components/Stage';
import { useLang } from '@/components/LanguageProvider';
import { UI_ASSETS } from '@/lib/games';
import { AvatarImage, SPRITE, Sprite } from '@/components/Sprite';
import { PinPad } from '@/components/PinPad';
import { errorText } from '@/lib/i18n';

type Student = { id: string; class_id: string | null; name: string; avatar_id: string; level: number };
type ClassRow = { id: string; name: string };

function LoginInner() {
  const { t } = useLang();
  const router = useRouter();
  const timedOut = useSearchParams().get('timeout') === '1';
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

  const classX = [35.5, 50, 64.4];
  return (
    <Stage bg={UI_ASSETS.start} showTopBar={false}>
      <div className="relative h-full">
        {/* 첫 화면과 같은 로고·슬롯 구성: 베이지 칸 3개=반 선택, 돌 막대 자리=명단 패널, 아래 알약=회원가입 */}
        <h1 className="absolute left-1/2 top-[17.5%] -translate-x-1/2 -translate-y-1/2 center-box">
          <Sprite src={SPRITE.logo} fallback={t.title} className="w-[42cqw] max-h-[25cqh] object-contain" />
        </h1>
        <span className="title-pill center-box absolute left-1/2 top-[33%] -translate-x-1/2 -translate-y-1/2 font-black text-[3.4cqh] whitespace-nowrap z-20">
          {t.loginButton}
        </span>
        {(classes.length ? classes.slice(0, 3) : [1, 2, 3].map((n) => ({ id: `loading-${n}`, name: `${n}${t.className}` }))).map((c, i) => (
          <button key={c.id} aria-pressed={classId === c.id}
            onClick={() => setClassId(classId === c.id ? '' : c.id)}
            className={`slot-btn text-[2.7cqh] whitespace-nowrap ${classId === c.id ? 'text-[#8a4b00]' : 'text-[#5a4632]'}`}
            style={{ left: `${classX[i]}%`, top: '43.5%', width: '12%', height: '8%', opacity: !classId || classId === c.id ? 1 : 0.55 }}>
            {c.name}
          </button>
        ))}
        {timedOut && (
          <p className="notice-pill center-box absolute left-1/2 top-[49.5%] -translate-x-1/2 -translate-y-1/2 z-30 font-black text-[2.3cqh] whitespace-nowrap">
            {t.autoLogoutNotice}
          </p>
        )}
        <div className="panel absolute left-1/2 top-[65.8%] -translate-x-1/2 -translate-y-1/2 w-[46%] h-[29cqh] flex flex-col items-center gap-[1cqh] px-[1.6cqw] pt-[2.9cqh] pb-[1.9cqh] z-20">
          <label className="game-btn w-[74%] shrink-0 gap-[0.6cqw] cursor-text" style={{ height: '6.4cqh' }}>
            <Sprite src={SPRITE.search} className="w-[4.2cqh] h-[4.2cqh] shrink-0" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t.searchName} aria-label={t.searchName}
              className="flex-1 min-w-0 bg-transparent font-black text-left text-[#3d2c17] placeholder:text-[#8a6b42] outline-none text-[2.6cqh]" />
          </label>
          {students === null ? (
            <div className="center-box flex-1 flex-col gap-[1cqh]">
              <Sprite src={SPRITE.loading} className="veil-spinner w-[6cqh] h-[6cqh]" />
              <p className="font-black text-[#5a4632] text-[2.6cqh]">{t.loading}</p>
            </div>
          ) : visible.length === 0 ? (
            <div className="center-box flex-1 flex-col gap-[0.8cqh]">
              <Sprite src={SPRITE.kidStand} className="h-[7.5cqh]" />
              <p className="center-box font-black text-[#5a4632] text-[2.6cqh] leading-snug">{t.errNoStudents}</p>
            </div>
          ) : (
            <div className="grid grid-cols-4 gap-[0.6cqw] w-full flex-1 overflow-auto content-start">
              {visible.map((s) => (
                <button key={s.id} onClick={() => setSelected(s)}
                  className="game-btn flex-col gap-[0.3cqh] h-[10.5cqh] text-[2.2cqh]">
                  <AvatarImage id={s.avatar_id} className="w-[5cqh] h-[5cqh]" />{s.name}
                </button>
              ))}
            </div>
          )}
          {message && <p className="center-box font-black text-[#b3261e] text-[2.3cqh]">{message}</p>}
        </div>
        <Link href="/signup" className="slot-btn text-[#5a4632] text-[2.4cqh] whitespace-nowrap underline underline-offset-4"
          style={{ left: '50%', top: '89.4%', width: '17%', height: '7.5%' }}>
          {t.signupButton}
        </Link>
      </div>
    </Stage>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginInner />
    </Suspense>
  );
}
