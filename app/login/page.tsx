"use client";
import { Suspense, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Butterflies } from '@/components/Butterflies';
import { Stage } from '@/components/Stage';
import { useLang } from '@/components/LanguageProvider';
import { UI_ASSETS } from '@/lib/games';
import { AvatarImage, SPRITE, Sprite } from '@/components/Sprite';
import { PinPad } from '@/components/PinPad';
import { rememberMe } from '@/lib/me';
import { call, forgetLogout, post, settleLogout } from '@/lib/net';
import { startStudent } from '@/lib/settings';
import { img } from '@/lib/img';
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
    // 이름을 누르자마자 비밀번호 화면이 뜨게 배경을 미리 받아 둡니다
    new Image().src = img(UI_ASSETS.pinEntry);
    call('/api/classes', {}, { tries: 3 })
      .then((r) => (r?.ok ? r.json() : null))
      .then((d: { classes?: ClassRow[] } | null) => { if (d?.classes) setClasses(d.classes); })
      .catch(() => {});
    call('/api/students', {}, { tries: 3 })
      .then(async (r) => {
        if (!r?.ok) throw new Error('api');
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
    // 밀린 로그아웃이 새 로그인보다 늦게 도착해 지우지 않게 먼저 끝냅니다
    await settleLogout();
    const res = await post('/api/auth/login', { studentId: selected.id, pin }, { tries: 2 });
    if (res?.ok) {
      localStorage.removeItem('hancam-guest');
      forgetLogout();
      rememberMe(null);
      rememberMe({ student: { id: selected.id, name: selected.name, avatar_id: selected.avatar_id, level: selected.level } });
      const data = (await res.json().catch(() => ({}))) as { settings?: unknown };
      startStudent(selected.id, data.settings);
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
      <Stage key="pin" bg={UI_ASSETS.pinEntry} variant="pin" showTopBar={false}
        onBack={() => { setSelected(null); setPin(''); setMessage(''); }}>
        <div className="relative h-full">
          <div className="absolute left-[7.4%] top-[2.6%] z-30 flex items-center gap-[0.8cqw]">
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

  // 배경 칸이 3개라, 반이 2개 이하면 첫 칸을 '모든 반'으로 채워 빈 칸을 남기지 않습니다.
  // 반 목록을 받기 전에는 빈 칸 대신 누를 수 없는 자리 표시를 보여줍니다.
  const slots: { id: string; name: string; pending?: boolean }[] = classes.length === 0
    ? [{ id: '', name: t.allClasses }, ...[1, 2].map((n) => ({ id: `pending-${n}`, name: `${n}${t.className}`, pending: true }))]
    : classes.length <= 2 ? [{ id: '', name: t.allClasses }, ...classes] : classes.slice(0, 3);
  return (
    <Stage bg={UI_ASSETS.login}>
      <Butterflies at="login" />
      <div className="relative h-full">
        {/* 첫 화면과 같은 로고·슬롯 구성: 베이지 칸 3개=반 선택, 돌 막대 자리=명단 패널, 아래 알약=회원가입 */}
        <h1 className="absolute left-[68%] top-[16%] -translate-x-1/2 -translate-y-1/2 center-box">
          <Sprite src={SPRITE.logo} className="w-[42cqw] max-h-[25cqh] object-contain" />
        </h1>
        <span className="title-pill center-box absolute left-[68%] top-[34.6%] -translate-x-1/2 -translate-y-1/2 font-black text-[2.8cqh] whitespace-nowrap z-20">
          {t.loginButton}
        </span>
        <div className="absolute left-[68%] top-[43.6%] -translate-x-1/2 -translate-y-1/2 flex gap-[0.6cqw] z-10">
          {slots.map((c) => (
            <button key={c.id} disabled={c.pending} aria-pressed={classId === c.id} onClick={() => setClassId(classId === c.id ? '' : c.id)}
              className={`game-btn w-[11cqw] h-[7cqh] text-[2.6cqh] ${classId === c.id ? 'primary' : ''}`}>{c.name}</button>
          ))}
        </div>
        {timedOut && (
          <p className="notice-pill center-box absolute left-[68%] top-[49.5%] -translate-x-1/2 -translate-y-1/2 z-30 font-black text-[2.3cqh] whitespace-nowrap">
            {t.autoLogoutNotice}
          </p>
        )}
        <div className="panel absolute left-[68%] top-[66.4%] -translate-x-1/2 -translate-y-1/2 w-[46%] h-[32cqh] flex flex-col items-center gap-[1cqh] px-[1.2cqw] py-[1.2cqh] z-20">
          <span className="center-box gap-[0.6cqw] w-[24cqw] h-[5.6cqh] rounded-[1.2cqh] bg-[#fffaf0] border-[0.35cqh] border-[#b9854a]">
            <Sprite src={SPRITE.search} className="w-[3cqh] h-[3cqh]" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t.searchName} aria-label={t.searchName}
              className="search-input bg-transparent font-bold outline-none w-[17cqw] text-[2.4cqh]" />
          </span>
          {students === null ? (
            <div className="center-box flex-1 flex-col gap-[1cqh]">
              <Sprite src={SPRITE.loading} className="veil-spinner w-[6cqh] h-[6cqh]" />
              <p className="font-black text-[#5a4632] text-[2.6cqh]">{t.loading}</p>
            </div>
          ) : visible.length === 0 ? (
            <div className="center-box flex-1 flex-col gap-[0.8cqh]">
              <Sprite src={SPRITE.kidStand} className="h-[9.5cqh]" />
              <p className="font-black text-[#5a4632] text-[2.6cqh]">{t.errNoStudents}</p>
            </div>
          ) : (
            <div className="grid grid-cols-5 gap-[0.5cqw] w-full flex-1 overflow-auto content-start">
              {visible.map((s) => (
                <button key={s.id} onClick={() => setSelected(s)}
                  className="name-card">
                  <AvatarImage id={s.avatar_id} className="w-[5cqh] h-[5cqh]" /><span className="fit">{s.name}</span>
                </button>
              ))}
            </div>
          )}
          {message && <p className="center-box font-black text-[#b3261e] text-[2.3cqh]">{message}</p>}
        </div>
        <Link href="/signup" className="game-btn primary absolute left-[68%] top-[89.6%] -translate-x-1/2 -translate-y-1/2 w-[18cqw] h-[7.6cqh] text-[2.8cqh] z-10">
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
