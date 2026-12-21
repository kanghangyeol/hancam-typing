/** 화면 전환 중에는 하늘색 배경+스피너만 보여 빈 화면 깜빡임을 막습니다. */
export default function Loading() {
  return (
    <div className="stage-wrap">
      <div className="stage">
        <div className="loading-veil">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/sprites/feedback-loading.webp" alt="" className="veil-spinner w-[7cqh] h-[7cqh] object-contain" />
        </div>
      </div>
    </div>
  );
}
