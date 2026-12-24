"use client";
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Butterflies } from '@/components/Butterflies';
import { Stage } from '@/components/Stage';
import { rememberMe } from '@/lib/me';
import { call, forgetLogout, post, settleLogout } from '@/lib/net';
import { startStudent } from '@/lib/settings';
import type { Me } from '@/lib/me-store';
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
  // 확인용으로 한 번 더 누른 PIN. confirming이면 패드가 두 번째 칸을 채웁니다
  const [pin2, setPin2] = useState('');
  const [confirming, setConfirming] = useState(false);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    call('/api/classes', {}, { tries: 3 })
      .then((r) => (r?.ok ? r.json() : null))
      .then((d: { classes?: ClassRow[] } | null) => {
        if (d?.classes?.length) { setClasses(d.classes); setClassId(d.classes[0].id); }
      })
      .catch(() => {});
  }, []);

  const submit = async () => {
    if (submitting) return;
    if (!name.trim()) { setMessage(t.errName); return; }
    if (!/^\d{4}$/.test(pin)) { setMessage(t.errPinFormat); return; }
    if (!confirming) { setConfirming(true); setPin2(''); setMessage(t.pinAgainHint); return; }
    if (pin2.length < 4) { setMessage(t.pinAgainHint); return; }
    if (pin2 !== pin) { setConfirming(false); setPin(''); setPin2(''); setMessage(t.errPinMismatch); return; }
    setSubmitting(true);
    // 밀린 로그아웃이 새 로그인보다 늦게 도착해 지우지 않게 먼저 끝냅니다
    await settleLogout();
    const res = await post('/api/students', { name, classId: classId || null, avatarId: avatar, pin }, { tries: 2 });
    if (res?.ok) {
      localStorage.removeItem('hancam-guest');
      forgetLogout();
      rememberMe(null);
      const { student } = (await res.json().catch(() => ({}))) as { student?: Me & { settings?: unknown } };
      // 새 학생은 이 컴퓨터의 지금 설정으로 시작합니다
      if (student?.id) { rememberMe({ student }); startStudent(student.id, student.settings); }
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
      <Butterflies at="signup" />
      <div className="relative h-full">
        {/* ① 이름: 배경 명패 칸 */}
        <input autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder={`1. ${t.stepName}`} aria-label={t.name} maxLength={20}
          className="search-input absolute left-[49.9%] top-[17.1%] -translate-x-1/2 -translate-y-1/2 w-[34%] h-[8%] bg-transparent outline-none text-center font-black text-[#5a4632] text-[3.4cqh]" />
        {/* 왼쪽 판 ② 반 ③ 캐릭터 */}
        <div className="absolute flex flex-col gap-[0.8cqh] px-[0.9cqw] py-[1.1cqh]" style={{ left: '21.9%', top: '32.8%', width: '39.5%', height: '42.4%' }}>
          {classes.length > 0 && (
            <div className="flex items-center gap-[0.6cqw]">
              {step(2, t.stepClass)}
              <span className="flex flex-1 justify-end gap-[0.5cqw]">
                {classes.map((c) => (
                  <button key={c.id} onClick={() => setClassId(c.id)} aria-pressed={classId === c.id}
                    className={`game-btn compact min-w-[6.6cqw] h-[5cqh] ${classId === c.id ? 'primary' : ''} text-[2.2cqh]`}>{c.name}</button>
                ))}
              </span>
            </div>
          )}
          {step(classes.length > 0 ? 3 : 2, t.stepAvatar)}
          <AvatarPicker value={avatar} onPick={setAvatar} />
        </div>
        {/* 오른쪽 판 ④ 비밀번호 */}
        <div className="absolute" style={{ left: '62.9%', top: '32.8%', width: '15.2%', height: '42.4%' }}>
          <PinPad title={step(classes.length > 0 ? 4 : 3, confirming ? t.stepPinAgain : t.stepPin)} value={confirming ? pin2 : pin} onChange={confirming ? setPin2 : setPin} onSubmit={() => void submit()} submitLabel={t.signup} />
        </div>
        {message && <p className="notice-pill absolute left-1/2 top-[70.5%] -translate-x-1/2 -translate-y-1/2 font-black text-[2.4cqh] whitespace-nowrap z-30">{message}</p>}
        {/* 배경 노란 버튼 칸 = 가입하기 */}
        <button onClick={submit} disabled={submitting} className="slot-btn font-black text-[#5a3200] text-[3.8cqh] disabled:opacity-60"
          style={{ left: '50%', top: '85%', width: '28%', height: '9.4%' }}>{t.signup}</button>
      </div>
    </Stage>
  );
}
