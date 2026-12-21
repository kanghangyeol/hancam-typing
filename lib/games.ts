import type { Lang } from './i18n';
import { PHOTO_WORDS } from './photos';

export const GAME_KEYS = [
  'photo_quiz', 'archery', 'monkey_coconut', 'soccer',
  'volleyball', 'maze', 'red_light_green_light',
] as const;
export type GameKey = (typeof GAME_KEYS)[number];

/** GPT UI 장면 이미지 매핑. 실제 파일은 public/ui/ 아래에 둡니다 (public/ui/README.md 참고). */
export const UI_ASSETS = {
  start: '/ui/start_screen.webp',
  login: '/ui/login.webp',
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

export const GAMES: Record<GameKey, { bg: string; name: Record<Lang, string>; mode: 'choice' | 'type' | 'action' | 'maze' }> = {
  photo_quiz: { bg: '/ui/photo_quiz.webp', mode: 'choice', name: { ko: '사진 단어 맞히기', km: 'ទាយពាក្យពីរូបភាព', en: 'Photo Word Quiz' } },
  archery: { bg: '/ui/archery.webp', mode: 'type', name: { ko: '활쏘기', km: 'បាញ់ព្រួញ', en: 'Archery' } },
  monkey_coconut: { bg: '/ui/monkey_coconut.webp', mode: 'type', name: { ko: '코코넛 원숭이', km: 'ស្វាដូង', en: 'Coconut Monkey' } },
  soccer: { bg: '/ui/soccer.webp', mode: 'type', name: { ko: '축구 승부차기', km: 'ទាត់បាល់ប៉េណាល់ទី', en: 'Soccer Penalty' } },
  volleyball: { bg: '/ui/volleyball.webp', mode: 'action', name: { ko: '배구', km: 'បាល់ទះ', en: 'Volleyball' } },
  maze: { bg: '/ui/maze.webp', mode: 'maze', name: { ko: '마우스 미로', km: 'ល្បែងកណ្តុរ', en: 'Mouse Maze' } },
  red_light_green_light: { bg: '/ui/red_light_green_light.webp', mode: 'type', name: { ko: '무궁화꽃이 피었습니다', km: 'ផ្កាបានរីកហើយ', en: 'Red Light Green Light' } },
};

/** 초등 2학년 수준 쉬운 단어 56개 (사진 게임 보기와 타이핑 게임 공용) */
const EMOJI: Record<string, string> = {
  apple: '🍎', banana: '🍌', mango: '🥭', egg: '🥚', milk: '🥛', bread: '🍞', rice: '🍚',
  dog: '🐶', cat: '🐱', cow: '🐮', pig: '🐷', fish: '🐟', bird: '🐦', duck: '🦆', rabbit: '🐰', elephant: '🐘', monkey: '🐵',
  book: '📚', pencil: '✏️', bag: '🎒', chair: '🪑', cup: '☕', spoon: '🥄', ball: '⚽', hat: '🧢', shoes: '👟', key: '🔑', bed: '🛏️',
  orange: '🍊', watermelon: '🍉', coconut: '🥥', pineapple: '🍍', carrot: '🥕', corn: '🌽', tomato: '🍅', chicken: '🐔', horse: '🐴', tiger: '🐯', lion: '🦁', goat: '🐐', butterfly: '🦋', frog: '🐸', turtle: '🐢', airplane: '✈️', boat: '⛵', motorcycle: '🏍️', umbrella: '☂️', clock: '🕐', scissors: '✂️', table: '🪵',
  car: '🚗', bus: '🚌', bicycle: '🚲', house: '🏠', flower: '🌸', tree: '🌳',
};
export const WORDS = PHOTO_WORDS.map((w) => ({ ...w, emoji: EMOJI[w.key] ?? '⭐' }));
export type Word = (typeof WORDS)[number];
