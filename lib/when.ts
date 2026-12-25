import type { Lang } from './i18n';

/** 기록을 세운 때를 캄보디아 시간으로 짧게 씁니다. 예: 12월 26일 14:05 · 26/12 14:05 · Dec 26, 14:05 */
export function whenText(iso: string | undefined, lang: Lang): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const part = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Phnom_Penh', ...o }).format(d);
  const day = part({ day: 'numeric' }); const month = part({ month: 'numeric' }); const time = part({ hour: '2-digit', minute: '2-digit', hour12: false });
  if (lang === 'ko') return `${month}월 ${day}일 ${time}`;
  if (lang === 'en') return `${part({ month: 'short' })} ${day}, ${time}`;
  return `${day}/${month} ${time}`;
}
