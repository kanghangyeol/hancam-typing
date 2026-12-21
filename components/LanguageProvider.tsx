"use client";
import { createContext, useContext, useEffect, useState } from 'react';
import { DICTS, type Dict, type Lang } from '@/lib/i18n';

const Ctx = createContext<{ lang: Lang; setLang: (l: Lang) => void; t: Dict }>({
  lang: 'km', setLang: () => {}, t: DICTS.km,
});
export const useLang = () => useContext(Ctx);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>('km');
  useEffect(() => {
    const saved = localStorage.getItem('hancam-lang') as Lang | null;
    if (saved && saved in DICTS) setLangState(saved);
    // 설정에서 고른 글자 크기를 모든 화면에 적용합니다.
    document.documentElement.style.setProperty('--fs', localStorage.getItem('hancam-font') ?? '1');
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dataset.lang = lang;
  }, [lang]);
  const setLang = (l: Lang) => {
    setLangState(l);
    localStorage.setItem('hancam-lang', l);
  };
  return <Ctx.Provider value={{ lang, setLang, t: DICTS[lang] }}>{children}</Ctx.Provider>;
}
