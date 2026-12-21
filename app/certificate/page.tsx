"use client";
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useLang } from '@/components/LanguageProvider';
import { SPRITE, Sprite } from '@/components/Sprite';
import { img } from '@/lib/img';

const KM_MONTHS = ['មករា', 'កុម្ភៈ', 'មីនា', 'មេសា', 'ឧសភា', 'មិថុនា', 'កក្កដា', 'សីហា', 'កញ្ញា', 'តុលា', 'វិច្ឆិកា', 'ធ្នូ'];

/** 수료증: 이름을 확인하고 바로 인쇄합니다(A4 가로). */
export default function CertificatePage() {
  const { lang, t } = useLang();
  const [name, setName] = useState('');
  const [date, setDate] = useState('');
  useEffect(() => {
    fetch('/api/auth/me').then((r) => r.json()).then((d: { student?: { name: string } | null }) => { if (d.student) setName(d.student.name); }).catch(() => {});
  }, []);
  useEffect(() => { 
    const d = new Date();
    // 크메르어 날짜를 모르는 컴퓨터가 있어 달 이름을 직접 씁니다
    setDate(lang === 'km' ? `ថ្ងៃទី${d.getDate()} ខែ${KM_MONTHS[d.getMonth()]} ឆ្នាំ${d.getFullYear()}`
      : d.toLocaleDateString(lang === 'ko' ? 'ko-KR' : 'en-US', { year: 'numeric', month: 'long', day: 'numeric' }));
  }, [lang]);
  return (
    <main className="cert-wrap">
      <div className="cert-bar">
        <Link href="/records" className="cert-back" aria-label={t.back}><Sprite src={SPRITE.back} className="w-full h-full" /></Link>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder={t.name} aria-label={t.name} maxLength={24} />
        <button onClick={() => window.print()} disabled={!name.trim()}>{t.printCert}</button>
      </div>
      <div className="cert">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={img('/ui/certificate.webp')} alt="" className="cert-bg" />
        <div className="cert-text">
          <h1>{t.certificate}</h1>
          <p className="cert-name">{name || '\u00a0'}</p>
          <p className="cert-body">{t.certBody}</p>
          <p className="cert-date">{date}</p>
        </div>
      </div>
    </main>
  );
}
