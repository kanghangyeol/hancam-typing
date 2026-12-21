"use client";
import { useEffect, useState } from 'react';
import { useMe } from '@/lib/me';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Stage } from '@/components/Stage';
import { useLang } from '@/components/LanguageProvider';
import { logoutAndGo } from '@/components/AuthWatcher';
import { FramedFace, Sprite } from '@/components/Sprite';
import { UI_ASSETS } from '@/lib/games';
import { getVolume, playSound, setVolume } from '@/lib/sound';

export default function SettingsPage() {
  const { t } = useLang();
  const router = useRouter();
  const [volume, setVol] = useState(0.6);
  const [hands, setHands] = useState(true);
  const { student, checked } = useMe();
  const [letters, setLetters] = useState(true);
  const [full, setFull] = useState(false);

  useEffect(() => {
    setVol(getVolume());
    setHands(localStorage.getItem('hancam-hands') !== '0');
    setLetters(localStorage.getItem('hancam-keys') !== '0');
    const sync = () => setFull(Boolean(document.fullscreenElement));
    sync(); document.addEventListener('fullscreenchange', sync);
    return () => document.removeEventListener('fullscreenchange', sync);
  }, []);

  // 배경은 빈 판이고, 스위치·막대 손잡이는 원래 디자인에서 떼어 낸 그림을 실제 조작 부품으로 씁니다.
  const label = (text: string, y: number) => (
    <span className="absolute center-box font-black text-[#5a4632] text-[2.8cqh] whitespace-nowrap"
      style={{ left: '34.4%', top: `${y}%`, transform: 'translateY(-50%)' }}>{text}</span>
  );
  const choice = (on: boolean) => `game-btn compact w-[8.6cqw] h-[5.8cqh] text-[2.2cqh] ${on ? 'primary' : ''}`;
  const toggle = (text: string, y: number, on: boolean, flip: () => void) => (
    <>
      {label(text, y)}
      <button role="switch" aria-checked={on} aria-label={text} className="px-switch" style={{ left: '69.7%', top: `${y}%` }} onClick={flip} />
    </>
  );
  return (
    <Stage bg={UI_ASSETS.settings}>
      <div className="relative h-full">
        <h2 className="title-pill absolute left-1/2 top-[13%] -translate-x-1/2 -translate-y-1/2 font-black text-[3.6cqh] whitespace-nowrap">{t.settings}</h2>
        <Link href="/home" aria-label={t.back} className="slot-btn" style={{ left: '78.5%', top: '13.4%', width: '6%', height: '10.6%', borderRadius: '50%' }} />

        {([['sound', 26.9], ['keys', 40.4], ['hand', 53.8], ['full', 67.3]] as const).map(([n, y]) => (
          <span key={n} className="absolute center-box" style={{ left: '29.6%', top: `${y}%`, transform: 'translate(-50%,-50%)' }}><Sprite src={`/sprites/icon/${n}.webp`} className="w-[9cqh] h-[7.4cqh] object-contain" /></span>
        ))}
        {/* 소리 크기: 막대를 움직이면 바로 저장되고, 놓으면 효과음으로 들려줍니다 */}
        {label(t.sound, 26.9)}
        <input type="range" min={0} max={1} step={0.1} value={volume} aria-label={t.sound} className="px-range"
          style={{ left: '52.8%', top: '26.9%', width: '17.3%', ['--v' as string]: `${volume * 100}%` }}
          onChange={(e) => { const v = Number(e.target.value); setVol(v); setVolume(v); }} onPointerUp={() => playSound('correct')} onKeyUp={() => playSound('correct')} />
        {toggle(t.keyLetters, 40.4, letters, () => { const v = !letters; setLetters(v); localStorage.setItem('hancam-keys', v ? '1' : '0'); })}
        {toggle(t.showHands, 53.8, hands, () => { const v = !hands; setHands(v); localStorage.setItem('hancam-hands', v ? '1' : '0'); })}
        {toggle(t.fullScreen, 67.3, full, () => { void (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.())?.catch(() => {}); })}

        <span className="absolute" style={{ left: '29.6%', top: '80.8%', transform: 'translate(-50%,-50%)' }}>{!checked ? null : student ? <FramedFace id={student.avatar_id} photo={student.profile_photo_url} size={8.6} /> : <Sprite src="/sprites/icon/person.webp" className="w-[9cqh] h-[8cqh] object-contain" />}</span>
        {/* 로그인 / 로그아웃 */}
        {label(student ? student.name : checked ? t.guestName : '', 80.8)}
        <span className="absolute" style={{ right: '25.8%', top: '80.8%', transform: 'translateY(-50%)' }}>
          {!checked ? null : student
            ? <button onClick={() => logoutAndGo(router)} className={`${choice(false)} w-[12cqw]`}>{t.logout}</button>
            : <Link href="/login" className={`${choice(true)} w-[12cqw]`}>{t.loginButton}</Link>}
        </span>
      </div>
    </Stage>
  );
}
