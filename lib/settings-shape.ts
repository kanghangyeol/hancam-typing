import type { Lang } from './i18n';

/** 학생마다 저장하는 설정. 없는 값은 그 컴퓨터의 설정을 씁니다. */
export type Settings = { lang?: Lang; volume?: number; keys?: boolean; hands?: boolean; texts?: Record<string, number> };

/** 믿을 수 없는 값에서 쓸 수 있는 설정만 골라 냅니다(서버와 화면이 함께 씁니다). */
export function cleanSettings(raw: unknown): Settings {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const out: Settings = {};
  if (r.lang === 'ko' || r.lang === 'km' || r.lang === 'en') out.lang = r.lang;
  if (typeof r.volume === 'number' && Number.isFinite(r.volume)) out.volume = Math.round(Math.min(1, Math.max(0, r.volume)) * 10) / 10;
  if (typeof r.keys === 'boolean') out.keys = r.keys;
  if (typeof r.hands === 'boolean') out.hands = r.hands;
  if (r.texts && typeof r.texts === 'object') {
    const texts: Record<string, number> = {};
    for (const [k, v] of Object.entries(r.texts as Record<string, unknown>)) {
      if (/^(position|word|short|long)-(ko|km|en)$/.test(k) && Number.isInteger(v) && (v as number) >= 0 && (v as number) < 50) texts[k] = v as number;
    }
    out.texts = texts;
  }
  return out;
}
