/**
 * 정책 숫자 모음 (가안).
 * 코인 보상·해금 가격·미션 목표·별 기준은 운영자가 확정하기 전까지의
 * 임시값입니다. 값을 바꿀 때는 이 파일만 수정하면 됩니다.
 */
export const POLICY = {
  /** 가입 시 기본 지급 코인 */
  signupCoins: 100,
  /** 게임 보상: 점수 100점당 코인, 최대 상한 */
  gameCoinPer100Score: 1,
  gameCoinCap: 50,
  /** 오늘의 미션 완료 보상 코인 */
  missionCompleteCoins: 20,
  /** 게임 시간(초) */
  gameDurationSec: 60,
  /** 콤보 피버 시작 콤보 */
  feverCombo: 5,
  /** 별 등급 기준 점수 (1성, 2성, 3성) */
  starScoreThresholds: [300, 700, 1200] as const,
  /** 타자 연습 별 기준: 정확도 % (1성, 2성, 3성) */
  starAccuracyThresholds: [70, 85, 95] as const,
  /** 미사용 자동 로그아웃 시간(분) */
  autoLogoutMinutes: 10,
  /** 프로필 사진 최대 크기(byte) */
  profilePhotoMaxBytes: 2 * 1024 * 1024,
} as const;

export type MissionKey = 'play_3_games' | 'combo_10' | 'correct_30' | 'typing_1';

export const MISSIONS: { key: MissionKey; goal: number }[] = [
  { key: 'play_3_games', goal: 3 },
  { key: 'combo_10', goal: 10 },
  { key: 'correct_30', goal: 30 },
  { key: 'typing_1', goal: 1 },
];

export function starsForScore(score: number): number {
  return POLICY.starScoreThresholds.filter((t) => score >= t).length;
}
export function starsForAccuracy(accuracy: number): number {
  return POLICY.starAccuracyThresholds.filter((t) => accuracy >= t).length;
}
export function gameRewardCoins(score: number): number {
  return Math.min(POLICY.gameCoinCap, Math.floor(score / 100) * POLICY.gameCoinPer100Score);
}
