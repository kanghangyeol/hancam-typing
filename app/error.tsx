"use client";
import { useLang } from '@/components/LanguageProvider';

/** 화면이 멈췄을 때(코드를 받다가 인터넷이 끊긴 경우 등) 하얀 화면 대신 다시 여는 버튼을 보여줍니다. */
export default function ErrorPage() {
  const { t } = useLang();
  return (
    <div className="stage-wrap">
      <div className="stage center-box">
        <div className="panel center-box flex-col gap-[2.4cqh] px-[4cqw] py-[4cqh] font-black text-[3.2cqh]">
          <span>{t.errGeneric}</span>
          <button onClick={() => window.location.reload()} className="game-btn primary w-[20cqw] h-[9cqh] text-[3.4cqh]">{t.again}</button>
        </div>
      </div>
    </div>
  );
}
