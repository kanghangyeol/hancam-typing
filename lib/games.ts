import type { Lang } from './i18n';

export const GAME_KEYS = [
  'photo_quiz', 'archery', 'monkey_coconut', 'soccer',
  'volleyball', 'maze', 'red_light_green_light',
] as const;
export type GameKey = (typeof GAME_KEYS)[number];

/** GPT UI 장면 이미지 매핑. 실제 파일은 public/ui/ 아래에 둡니다 (public/ui/README.md 참고). */
export const UI_ASSETS = {
  start: '/ui/start_screen.webp',
  base: '/ui/base_screen.webp',
  mainMenu: '/ui/main_menu.webp',
  gameSelection: '/ui/game_selection.webp',
  typingPractice: '/ui/typing_practice.webp',
  characterSelection: '/ui/character_selection.webp',
  leaderboard: '/ui/leaderboard.webp',
  profileRecords: '/ui/profile_records.webp',
  pinEntry: '/ui/pin_entry.webp',
  settings: '/ui/settings_v1.webp',
  victory: '/ui/victory.webp',
} as const;

export const GAMES: Record<GameKey, { bg: string; name: Record<Lang, string>; mode: 'choice' | 'type' | 'maze' }> = {
  photo_quiz: { bg: '/ui/photo_quiz.webp', mode: 'choice', name: { ko: '사진 단어 맞히기', km: 'ទាយពាក្យពីរូបភាព', en: 'Photo Word Quiz' } },
  archery: { bg: '/ui/archery.webp', mode: 'type', name: { ko: '화살 던지기', km: 'បាញ់ព្រួញ', en: 'Archery' } },
  monkey_coconut: { bg: '/ui/monkey_coconut.webp', mode: 'type', name: { ko: '코코넛 원숭이', km: 'ស្វាដូង', en: 'Coconut Monkey' } },
  soccer: { bg: '/ui/soccer.webp', mode: 'type', name: { ko: '축구 승부차기', km: 'ទាត់បាល់ប៉េណាល់ទី', en: 'Soccer Penalty' } },
  volleyball: { bg: '/ui/volleyball.webp', mode: 'type', name: { ko: '배구', km: 'បាល់ទះ', en: 'Volleyball' } },
  maze: { bg: '/ui/maze.webp', mode: 'maze', name: { ko: '마우스 미로', km: 'ល្បែងកណ្តុរ', en: 'Mouse Maze' } },
  red_light_green_light: { bg: '/ui/red_light_green_light.webp', mode: 'type', name: { ko: '무궁화꽃이 피었습니다', km: 'ផ្កាបានរីកហើយ', en: 'Red Light Green Light' } },
};

/** 캄보디아 초등학생 수준 단어 (사진 게임 보기와 타이핑 게임 공용) */
export const WORDS: { emoji: string; ko: string; km: string; en: string }[] = [
  { emoji: '🍎', ko: '사과', km: 'ប៉ោម', en: 'apple' },
  { emoji: '🍌', ko: '바나나', km: 'ចេក', en: 'banana' },
  { emoji: '🥥', ko: '코코넛', km: 'ដូង', en: 'coconut' },
  { emoji: '🐶', ko: '강아지', km: 'ឆ្កែ', en: 'dog' },
  { emoji: '🐱', ko: '고양이', km: 'ឆ្មា', en: 'cat' },
  { emoji: '🐘', ko: '코끼리', km: 'ដំរី', en: 'elephant' },
  { emoji: '🐵', ko: '원숭이', km: 'ស្វា', en: 'monkey' },
  { emoji: '🌴', ko: '야자수', km: 'ដើមត្នោត', en: 'palm' },
  { emoji: '🌸', ko: '꽃', km: 'ផ្កា', en: 'flower' },
  { emoji: '☀️', ko: '태양', km: 'ព្រះអាទិត្យ', en: 'sun' },
  { emoji: '🌙', ko: '달', km: 'ព្រះចន្ទ', en: 'moon' },
  { emoji: '⭐', ko: '별', km: 'ផ្កាយ', en: 'star' },
  { emoji: '🏫', ko: '학교', km: 'សាលា', en: 'school' },
  { emoji: '📚', ko: '책', km: 'សៀវភៅ', en: 'book' },
  { emoji: '✏️', ko: '연필', km: 'ខ្មៅដៃ', en: 'pencil' },
  { emoji: '⚽', ko: '축구공', km: 'បាល់ទាត់', en: 'ball' },
  { emoji: '🚲', ko: '자전거', km: 'កង់', en: 'bicycle' },
  { emoji: '🏠', ko: '집', km: 'ផ្ទះ', en: 'house' },
  { emoji: '💧', ko: '물', km: 'ទឹក', en: 'water' },
  { emoji: '🍚', ko: '밥', km: 'បាយ', en: 'rice' },
];
export const AVATARS = ['🐵', '🐘', '🐱', '🐶', '🐰', '🐼', '🌸', '🥥', '🌴', '⚽', '🦋', '🐢'];
