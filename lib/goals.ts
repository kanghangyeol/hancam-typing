import type { GameKey } from './games';

/**
 * 게임마다 끝내야 할 개수(goal)와 제한 시간(limit, 초).
 * 다 끝내면 걸린 시간으로, 못 끝내면 맞힌 개수로 순위를 정합니다.
 */
export const GOALS: Record<GameKey, { goal: number; limit: number }> = {
  photo_quiz: { goal: 12, limit: 60 },
  archery: { goal: 12, limit: 60 },
  monkey_coconut: { goal: 10, limit: 60 },
  soccer: { goal: 10, limit: 60 },
  volleyball: { goal: 2, limit: 180 },
  red_light_green_light: { goal: 10, limit: 120 },
  maze: { goal: 10, limit: 900 },
};

/** 보기를 고르는 게임에서 틀리면 더해지는 시간(초). 아무거나 눌러서 빨라지지 않게 합니다. */
export const WRONG_PENALTY = 2;

/** 이 때부터의 기록만 순위에 씁니다. 그 전 점수는 계산 방식이 달라 비교할 수 없습니다. */
export const RANK_SINCE = '2026-12-21T16:31:00Z';

/** 규칙이 바뀐 게임은 그때부터의 기록만 순위에 씁니다. 배구: 제한 시간 1분 → 3분, 무궁화꽃: 단어 6개 → 10개·1분 → 2분(2026-12-26) */
const GAME_SINCE: Partial<Record<GameKey, string>> = { volleyball: '2026-12-25T16:40:00Z', red_light_green_light: '2026-12-25T16:50:00Z' };
/** 이 게임의 기록이 순위에 쓰이는지 */
export const countsForRank = (game: string, createdAt: string | undefined) =>
  !createdAt || Date.parse(createdAt) >= Date.parse(GAME_SINCE[game as GameKey] ?? RANK_SINCE);

const CLEAR = 1000; const SPAN = 600;

/** 끝냄: 1000~1600점(빠를수록 높음). 못 끝냄: 맞힌 비율만큼 0~599점. */
export function finalScore(game: GameKey, correct: number, sec: number): number {
  const { goal, limit } = GOALS[game];
  if (correct >= goal) return CLEAR + Math.round(SPAN * (1 - Math.min(sec, limit) / limit));
  return Math.floor((Math.max(0, correct) / goal) * SPAN);
}

/** 저장된 점수에서 기록을 되읽습니다. */
function readScore(game: GameKey, score: number): { cleared: boolean; sec: number; correct: number; goal: number } {
  const { goal, limit } = GOALS[game];
  if (score >= CLEAR) return { cleared: true, sec: Math.round(((CLEAR + SPAN - score) / SPAN) * limit * 10) / 10, correct: goal, goal };
  return { cleared: false, sec: limit, correct: Math.ceil((score / SPAN) * goal - 1e-6), goal };
}

/** 화면에 보일 기록: '23.4초', '1분 5초' 또는 '7/10' */
export function secText(sec: number, unit: string): string {
  return `${sec >= 100 ? Math.round(sec) : sec.toFixed(1)}${/^[a-zក-៿]/.test(unit) ? ' ' : ''}${unit}`;
}
export function recordText(game: GameKey, score: number, unit: string): string {
  const r = readScore(game, score);
  return r.cleared ? secText(r.sec, unit) : `${r.correct}/${r.goal}`;
}
