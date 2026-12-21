/** 쥐·고양이 미로 규칙. 화면과 분리해 두어 이길 수 있는지 자동으로 시험할 수 있습니다. */
export type Pos = { x: number; y: number };
export type Cat = Pos & { chase: number; rest: number; from: Pos | null };
/** sight: 이 칸 수 안에 들어오면 쫓아옴, chase: 쫓는 최대 걸음, rest: 지쳐서 쉬는 걸음 */
export type StageDef = { map: string[]; catMs: number; cats: number; timeSec: number; sight: number; chase: number; rest: number };

/** 미로 6단계: 1=벽. 막다른 길을 터서 어디서든 돌아서 피할 수 있습니다. */
export const STAGES: StageDef[] = [
  { catMs: 850, cats: 1, timeSec: 60, sight: 3, chase: 5, rest: 5, map: [
    '1111111111111', '1000000000001', '1010101110101', '1010101000101',
    '1010101011101', '1010001000001', '1011101011101', '1000001000001',
    '1111111111111',
  ] },
  { catMs: 790, cats: 1, timeSec: 70, sight: 3, chase: 5, rest: 5, map: [
    '111111111111111', '100000001000001', '101111101010101', '100000100010001',
    '111010111110101', '100010001000101', '101111101011101', '101000100010001',
    '101010111110101', '100010000000001', '111111111111111',
  ] },
  { catMs: 740, cats: 1, timeSec: 90, sight: 4, chase: 5, rest: 5, map: [
    '111111111111111', '100000100010001', '101110101010101', '100000101000001',
    '101111101111101', '101000001000101', '101011111010101', '101000100000101',
    '101110101011101', '100000100000001', '111111111111111',
  ] },
  { catMs: 700, cats: 1, timeSec: 80, sight: 4, chase: 6, rest: 5, map: [
    '11111111111111111', '10000000000000001', '10111110101110101', '10000010101000101',
    '11111010101011101', '10001000100010001', '10101010111110101', '10000010000000101',
    '10101111111111101', '10000000000000001', '11111111111111111',
  ] },
  { catMs: 690, cats: 2, timeSec: 90, sight: 4, chase: 5, rest: 5, map: [
    '11111111111111111', '10000000100000001', '10111110101011101', '10000010001000101',
    '10111011111110101', '10100000000010101', '10101011101010101', '10101000101010101',
    '10101110101010101', '10101000101000101', '10101011101111101', '10001000000000001',
    '11111111111111111',
  ] },
  { catMs: 720, cats: 2, timeSec: 120, sight: 3, chase: 5, rest: 6, map: [
    '1111111111111111111', '1000100000100000001', '1010101010101110101', '1000101010001000101',
    '1011101010111011101', '1010001000000010001', '1010111011111010011', '1010000010001000001',
    '1011111010101011101', '1010001010101000001', '1010101010101110101', '1000100000100000001',
    '1111111111111111111',
  ] },
];

const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]] as const;
const open = (map: string[], x: number, y: number) => map[y]?.[x] === '0';

/** 목표 칸에서 각 칸까지의 걸음 수 */
export function distances(map: string[], to: Pos): Map<string, number> {
  const dist = new Map([[`${to.x},${to.y}`, 0]]);
  const queue = [to];
  for (let i = 0; i < queue.length; i++) {
    const c = queue[i];
    for (const [dx, dy] of DIRS) {
      const k = `${c.x + dx},${c.y + dy}`;
      if (!open(map, c.x + dx, c.y + dy) || dist.has(k)) continue;
      dist.set(k, dist.get(`${c.x},${c.y}`)! + 1);
      queue.push({ x: c.x + dx, y: c.y + dy });
    }
  }
  return dist;
}

export function catStarts(def: StageDef): Cat[] {
  const w = def.map[0].length; const h = def.map.length;
  return [{ x: w - 2, y: 1 }, { x: 1, y: h - 2 }].slice(0, def.cats).map((p) => ({ ...p, chase: 0, rest: 3, from: null }));
}

/**
 * 고양이 한 걸음. 멀리 있으면 돌아다니고, 가까우면 쫓아오다가 지치면 잠시 쉽니다.
 * 끝없이 쫓아오면 외길에서 피할 방법이 없으므로 반드시 쉬는 때를 둡니다.
 */
export function stepCat(def: StageDef, cat: Cat, mouse: Pos, random: () => number = Math.random): Cat {
  if (cat.rest > 0) return { ...cat, rest: cat.rest - 1 };
  const dist = distances(def.map, mouse);
  const at = (p: Pos) => dist.get(`${p.x},${p.y}`) ?? 999;
  const next = DIRS.map(([dx, dy]) => ({ x: cat.x + dx, y: cat.y + dy })).filter((p) => open(def.map, p.x, p.y));
  if (!next.length || at(cat) === 0) return cat;
  const here = { x: cat.x, y: cat.y };
  if (cat.chase > 0 || at(cat) <= def.sight) {
    const chase = (cat.chase || def.chase + 1) - 1;
    const best = next.reduce((a, b) => (at(b) < at(a) ? b : a));
    return { ...best, chase, rest: chase === 0 ? def.rest : 0, from: here };
  }
  const forward = next.filter((p) => p.x !== cat.from?.x || p.y !== cat.from?.y);
  const pool = forward.length ? forward : next;
  return { ...pool[Math.floor(random() * pool.length)], chase: 0, rest: 0, from: here };
}
