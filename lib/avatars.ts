/** 아바타 40종. price 0은 무료, 그 외는 코인으로 해금합니다(가격은 가안, lib/policy.ts 참고). */
export type AvatarCategory = 'people' | 'animal' | 'cambodia' | 'adventure';
export type Avatar = { id: string; emoji: string; category: AvatarCategory; price: number; img?: string };

const make = (category: AvatarCategory, rows: [string, string, number][]): Avatar[] =>
  rows.map(([id, emoji, price]) => ({ id, emoji, category, price }));

export const AVATAR_CATEGORIES: AvatarCategory[] = ['people', 'animal', 'cambodia', 'adventure'];

export const AVATARS: Avatar[] = [
  ...make('people', [
    ['kid-boy', '👦', 0], ['kid-girl', '👧', 0], ['student', '🧑‍🎓', 0],
    ['teacher', '🧑‍🏫', 30], ['artist', '🧑‍🎨', 30], ['singer', '🧑‍🎤', 50],
    ['athlete', '🏃', 50], ['superhero', '🦸', 80], ['ninja', '🥷', 80], ['wizard', '🧙', 100],
  ]),
  ...make('animal', [
    ['monkey', '🐵', 0], ['elephant', '🐘', 0], ['cat', '🐱', 0],
    ['dog', '🐶', 0], ['rabbit', '🐰', 30], ['panda', '🐼', 30],
    ['turtle', '🐢', 30], ['butterfly', '🦋', 50], ['owl', '🦉', 50], ['tiger', '🐯', 80],
  ]),
  ...make('cambodia', [
    ['lotus', '🪷', 0], ['palm', '🌴', 0], ['coconut', '🥥', 0],
    ['mango', '🥭', 30], ['tuk-tuk', '🛺', 30], ['temple', '🛕', 50],
    ['rice', '🍚', 30], ['fish', '🐟', 30], ['sun', '☀️', 50], ['krama', '🧣', 80],
  ]),
  ...make('adventure', [
    ['soccer', '⚽', 0], ['rocket', '🚀', 0], ['star', '⭐', 0],
    ['volleyball', '🏐', 30], ['bicycle', '🚲', 30], ['boat', '⛵', 50],
    ['airplane', '✈️', 50], ['crown', '👑', 80], ['gem', '💎', 100], ['dragon', '🐉', 100],
  ]),
];

// GPT 스프라이트 아바타 24종을 기존 id에 연결합니다. 나머지는 이모지 유지.
const AVATAR_IMG: Record<string, number> = {
  'kid-boy': 1, 'kid-girl': 2, student: 3, teacher: 4, artist: 5, singer: 6,
  athlete: 11, superhero: 7, ninja: 8, wizard: 9,
  monkey: 13, elephant: 14, cat: 15, dog: 16, rabbit: 17, panda: 18,
  lotus: 19, coconut: 20, 'tuk-tuk': 21, temple: 22,
  soccer: 24, volleyball: 23, crown: 12, palm: 10,
};
for (const a of AVATARS) {
  const n = AVATAR_IMG[a.id];
  if (n) a.img = `/sprites/avatars/avatar-${String(n).padStart(2, '0')}.webp`;
}

export const FREE_AVATAR_IDS = AVATARS.filter((a) => a.price === 0).map((a) => a.id);

/** avatar_id가 새 id면 이모지로, 옛 데이터(이모지 자체 저장)면 그대로 보여줍니다. */
export function avatarEmoji(avatarId: string | null | undefined): string {
  if (!avatarId) return '🐵';
  return AVATARS.find((a) => a.id === avatarId)?.emoji ?? avatarId;
}
export function findAvatar(id: string): Avatar | undefined {
  return AVATARS.find((a) => a.id === id);
}
