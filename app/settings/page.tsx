"use client";
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Stage } from '@/components/Stage';
import { useLang } from '@/components/LanguageProvider';
import { logoutAndGo } from '@/components/AuthWatcher';
import { LANGS } from '@/lib/i18n';
import { UI_ASSETS } from '@/lib/games';
import { getVolume, playSound, setVolume } from '@/lib/sound';

export default function SettingsPage() {
  const { lang, setLang, t } = useLang();
  const router = useRouter();
  const [volume, setVol] = useState(0.6);
  const [hands, setHands] = useState(true);
  const [student, setStudent] = useState<{ name: string } | null>(null);
  const [fontScale, setFontScale] = useState(1);

  useEffect(() => {
    setVol(getVolume());
    setHands(localStorage.getItem('hancam-hands') !== '0');
    const scale = Number(localStorage.getItem('hancam-font') ?? '1') || 1;
    setFontScale(scale);
    document.documentElement.style.setProperty('--fs', String(scale));
  }, []);

  useEffect(() => {
    fetch('/api/auth/me').then((r) => r.json())
      .then((d: { student?: { name: string } | null }) => setStudent(d.student ?? null)).catch(() => {});
  }, []);

  const applyFont = (scale: number) => {
    setFontScale(scale);
    localStorage.setItem('hancam-font', String(scale));
    document.documentElement.style.setProperty('--fs', String(scale));
  };

  // 배경에 그려진 설정 화면을 그대로 살립니다. 그려진 스위치·막대 자리에 같은 모양의 실제 조작 부품을 얹습니다.
  const label = (text: string, y: number) => (
    <span className="absolute center-box font-black text-[#5a4632] text-[2.8cqh] whitespace-nowrap"
      style={{ left: '34.4%', top: `${y}%`, transform: 'translateY(-50%)' }}>{text}</span>
  );
  const cover = (x: number, w: number, y: number) => (
    <span aria-hidden className="absolute bg-[#fee7bc]" style={{ left: `${x}%`, top: `${y}%`, width: `${w}%`, height: '7.6%', transform: 'translateY(-50%)' }} />
  );
  const choice = (on: boolean) => `game-btn compact w-[8.6cqw] h-[5.8cqh] text-[2.2cqh] ${on ? 'primary' : ''}`;
  const SIZES = [0.9, 1, 1.15];
  const sizeIndex = Math.max(0, SIZES.indexOf(fontScale));
  return (
    <Stage bg={UI_ASSETS.settings}>
      <div className="relative h-full">
        <h2 className="title-pill absolute left-1/2 top-[13%] -translate-x-1/2 -translate-y-1/2 font-black text-[3.6cqh] whitespace-nowrap">{t.settings}</h2>
        <Link href="/home" aria-label={t.back} className="slot-btn" style={{ left: '78.5%', top: '13.4%', width: '6%', height: '10.6%', borderRadius: '50%' }} />

        {/* 언어: 셋 중 하나를 고르므로 스위치 대신 버튼 */}
        {label(t.language, 26.9)}
        {cover(64.5, 10.2, 26.9)}
        <span className="absolute flex gap-[0.5cqw]" style={{ right: '25.8%', top: '26.9%', transform: 'translateY(-50%)' }}>
          {LANGS.map((l) => (
            <button key={l.code} aria-pressed={lang === l.code} onClick={() => setLang(l.code)} className={choice(lang === l.code)}>{l.label}</button>
          ))}
        </span>

        {/* 소리 크기: 막대를 움직이면 바로 저장되고, 놓으면 효과음으로 들려줍니다 */}
        {label(t.sound, 40.4)}
        {cover(52.4, 18, 40.4)}
        <input type="range" min={0} max={1} step={0.1} value={volume} aria-label={t.sound} className="px-range"
          style={{ left: '52.8%', top: '40.4%', width: '17.3%', ['--v' as string]: `${volume * 100}%` }}
          onChange={(e) => { const v = Number(e.target.value); setVol(v); setVolume(v); }} onPointerUp={() => playSound('correct')} onKeyUp={() => playSound('correct')} />

        {/* 글자 크기: 작게·보통·크게 3단계 */}
        {label(t.fontSize, 53.8)}
        {cover(52.4, 18, 53.8)}
        <input type="range" min={0} max={2} step={1} value={sizeIndex} aria-label={t.fontSize} className="px-range"
          aria-valuetext={[t.fontSmall, t.fontNormal, t.fontBig][sizeIndex]}
          style={{ left: '52.8%', top: '53.8%', width: '17.3%', ['--v' as string]: `${sizeIndex * 50}%` }}
          onChange={(e) => applyFont(SIZES[Number(e.target.value)])} />

        {/* 손 안내: 스위치 */}
        {label(t.showHands, 67.3)}
        {cover(65.2, 9, 67.3)}
        <button role="switch" aria-checked={hands} aria-label={t.showHands} className="px-switch" style={{ left: '69.7%', top: '67.3%' }}
          onClick={() => { const v = !hands; setHands(v); localStorage.setItem('hancam-hands', v ? '1' : '0'); }} />

        {/* 로그인 / 로그아웃 */}
        {label(student ? student.name : t.guestName, 80.8)}
        {cover(65.2, 9, 80.8)}
        <span className="absolute" style={{ right: '25.8%', top: '80.8%', transform: 'translateY(-50%)' }}>
          {student
            ? <button onClick={() => logoutAndGo(router)} className={`${choice(false)} w-[12cqw]`}>{t.logout}</button>
            : <Link href="/login" className={`${choice(true)} w-[12cqw]`}>{t.loginButton}</Link>}
        </span>
      </div>
    </Stage>
  );
}
