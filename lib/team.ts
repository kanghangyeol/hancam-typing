/** 허니캄보 팀 명단. 사람을 더하거나 뺄 때는 여기만 고치면 됩니다. */
export type TeamRole = 'dad' | 'director' | 'daughter' | 'leader' | 'subLeader';

export const TEAM_LEADS: { role: TeamRole; name: string }[] = [
  { role: 'dad', name: '최명근' },
  { role: 'director', name: '최종산' },
  { role: 'daughter', name: '최지원' },
];

export const TEAM_CAPTAINS: { role: TeamRole; name: string }[] = [
  { role: 'leader', name: '김태희' },
  { role: 'subLeader', name: '강한결' },
];

/** 단원은 가나다순입니다 */
export const TEAM_MEMBERS = [
  '김규리', '김민지', '김성현', '김연주', '김영은', '나윤서', '박민애', '박서윤',
  '박청규', '배희진', '백고은', '송아림', '안민서', '엄지유', '우나경', '이수민',
  '이예은', '이은진', '이지훈', '임민희', '임서령', '정민희', '정지원', '조서희',
];
