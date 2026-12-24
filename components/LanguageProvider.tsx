"use client";
import { createContext, useContext, useEffect, useState } from 'react';
import { DICTS, type Dict, type Lang } from '@/lib/i18n';
import { SETTINGS_EVENT, saveSetting } from '@/lib/settings';

const Ctx = createContext<{ lang: Lang; setLang: (l: Lang) => void; t: Dict }>({
  lang: 'km', setLang: () => {}, t: DICTS.km,
});
export const useLang = () => useContext(Ctx);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>('km');
  useEffect(() => {
    // 로그인·로그아웃으로 학생 설정이 바뀌면 다시 읽습니다
    const read = () => {
      const saved = localStorage.getItem('hancam-lang') as Lang | null;
      if (saved && saved in DICTS) setLangState(saved);
    };
    read();
    window.addEventListener(SETTINGS_EVENT, read);
    return () => window.removeEventListener(SETTINGS_EVENT, read);
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dataset.lang = lang;
  }, [lang]);
  const setLang = (l: Lang) => {
    setLangState(l);
    saveSetting({ lang: l });
  };
  return <Ctx.Provider value={{ lang, setLang, t: DICTS[lang] }}>{children}</Ctx.Provider>;
}
