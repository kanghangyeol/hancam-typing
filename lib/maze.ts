/** 쥐·고양이 미로 규칙. 화면과 분리해 두어 이길 수 있는지 자동으로 시험할 수 있습니다. */
export type Pos = { x: number; y: number };
export type Cat = Pos & { chase: number; rest: number; from: Pos | null; hunter: boolean };
/** sight: 이 칸 수 안에 들어오면 쫓아옴, chase: 쫓는 최대 걸음, rest: 지쳐서 쉬는 걸음 */
type StageDef = { map: string[]; catMs: number; cats: number; timeSec: number; sight: number; chase: number; rest: number };

/** 미로 10단계: 1=벽. 뒤로 갈수록 넓어지고 고양이가 빨라지며 늘어납니다. 막다른 길을 터서 어디서든 돌아서 피할 수 있습니다. */
export const STAGES: StageDef[] = [
  { catMs: 850, cats: 1, timeSec: 60, sight: 3, chase: 5, rest: 5, map: [
    '1111111111111', '1000000000001', '1010101110101', '1010101000101',
    '1010101011101', '1010001000001', '1011101011101', '1000001000001',
    '1111111111111',
  ] },
  { catMs: 800, cats: 1, timeSec: 70, sight: 3, chase: 5, rest: 5, map: [
    '11111111111111111', '10000000000000001', '10111110101110101', '10000010101000101',
    '11111010101011101', '10001000100010001', '10101010111110101', '10000010000000101',
    '10101111111111101', '10000000000000001', '11111111111111111',
  ] },
  { catMs: 760, cats: 1, timeSec: 80, sight: 3, chase: 5, rest: 5, map: [
    '111111111111111', '100000001000001', '101111101010101', '100000100010001',
    '111010111110101', '100010001000101', '101111101011101', '101000100010001',
    '101010111110101', '100010000000001', '111111111111111',
  ] },
  { catMs: 730, cats: 1, timeSec: 110, sight: 4, chase: 5, rest: 5, map: [
    '111111111111111', '100000100010001', '101110101010101', '100000101000001',
    '101111101111101', '101000001000101', '101011111010101', '101000100000101',
    '101110101011101', '100000100000001', '111111111111111',
  ] },
  { catMs: 710, cats: 2, timeSec: 90, sight: 4, chase: 5, rest: 5, map: [
    '11111111111111111', '10000000100000001', '10111110101011101', '10000010001000101',
    '10111011111110101', '10100000000010101', '10101011101010101', '10101000101010101',
    '10101110101010101', '10101000101000101', '10101011101111101', '10001000000000001',
    '11111111111111111',
  ] },
  { catMs: 700, cats: 2, timeSec: 160, sight: 3, chase: 5, rest: 6, map: [
    '1111111111111111111', '1000100000100000001', '1010101010101110101', '1000101010001000101',
    '1011101010111011101', '1010001000000010001', '1010111011111010011', '1010000010001000001',
    '1011111010101011101', '1010001010101000001', '1010101010101110101', '1000100000100000001',
    '1111111111111111111',
  ] },
  { catMs: 670, cats: 3, timeSec: 120, sight: 4, chase: 6, rest: 5, map: [
    '1111111111111111111', '1000001000100000001', '1010101010101110101', '1010101010001000101',
    '1010101011111011101', '1010101000001000001', '1010101111101010111', '1010100000001000001',
    '1010111111111010101', '1010000010001000101', '1010111010101111101', '1000000000100000001',
    '1111111111111111111',
  ] },
  { catMs: 630, cats: 3, timeSec: 150, sight: 5, chase: 7, rest: 5, map: [
    '111111111111111111111', '100010000000000000001', '101010101111101111101', '101010100000001000001',
    '101010111011111011101', '100010001000001010001', '101110101111101010111', '100000100000100010001',
    '111011111110101111101', '100000001000101000001', '101110101011101011101', '100000100000001000001',
    '111111111111111111111',
  ] },
  { catMs: 630, cats: 3, timeSec: 170, sight: 4, chase: 6, rest: 5, map: [
    '111111111111111111111', '100010000000001000001', '101010101110101010101', '101010100000100000101',
    '101010111110111011101', '100010100010001010001', '101110101011101010111', '100010001000101000001',
    '111010111110101111101', '100010000000100000101', '101110101110111110101', '101000100010001000101',
    '101010111011101010101', '100000000000000010001', '111111111111111111111',
  ] },
  { catMs: 590, cats: 5, timeSec: 170, sight: 5, chase: 7, rest: 5, map: [
    '11111111111111111111111', '10000000100000000010001', '10111110101111101010101', '10000010000000101000001',
    '11111010111110101010101', '10000010001000101010101', '10111010101010101010101', '10000010000010101000001',
    '10101010111110101110101', '10100010100000100010101', '10111110101011101010101', '10100000101000101010001',
    '10101111101010101010101', '10000000001000000010001', '11111111111111111111111',
  ] },
];

/** 이 단계부터 첫 번째 고양이는 멀리서도 쥐를 계속 따라다닙니다. 몇 걸음마다 잠깐 숨을 고릅니다. */
const HUNT_FROM = 4; const HUNT_STEPS = 5; const HUNT_REST = 4;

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
  // 주어진 자리에서 가장 가까운 빈칸
  const near = (tx: number, ty: number): Pos => {
    let at = { x: w - 2, y: 1 }; let best = 99;
    def.map.forEach((row, y) => [...row].forEach((c, x) => {
      const d = Math.abs(x - tx) + Math.abs(y - ty);
      if (c === '0' && d < best) { best = d; at = { x, y }; }
    }));
    return at;
  };
  // 오른쪽 위, 왼쪽 아래, 한가운데, 그다음(마지막 단계) 위쪽 가운데와 아래쪽 가운데
  const starts = [{ x: w - 2, y: 1 }, { x: 1, y: h - 2 }, near((w - 1) / 2, (h - 1) / 2), near((w - 1) / 2, 1), near((w - 1) / 2, h - 2)];
  return starts.slice(0, def.cats).map((p, i) => ({ ...p, chase: 0, rest: 3, from: null, hunter: i === 0 && STAGES.indexOf(def) >= HUNT_FROM }));
}

/** 고양이가 한 칸 가는 시간(ms). 단계가 오를수록 첫 번째 고양이가 조금씩 더 빨라집니다(마지막 단계는 다른 고양이보다 약 30% 빠름). */
export function catStepMs(def: StageDef, index: number): number {
  const stage = STAGES.indexOf(def);
  return index === 0 ? Math.round(def.catMs * (1 - Math.min(0.22, stage * 0.025))) : def.catMs;
}

/**
 * 고양이 한 걸음. 따라다니는 고양이(hunter)가 아니면, 멀리 있으면 돌아다니고, 가까우면 쫓아오다가 지치면 잠시 쉽니다.
 * 끝없이 쫓아오면 외길에서 피할 방법이 없으므로 반드시 쉬는 때를 둡니다.
 */
export function stepCat(def: StageDef, cat: Cat, mouse: Pos, random: () => number = Math.random): Cat {
  if (cat.rest > 0) return { ...cat, rest: cat.rest - 1 };
  const dist = distances(def.map, mouse);
  const at = (p: Pos) => dist.get(`${p.x},${p.y}`) ?? 999;
  const next = DIRS.map(([dx, dy]) => ({ x: cat.x + dx, y: cat.y + dy })).filter((p) => open(def.map, p.x, p.y));
  if (!next.length || at(cat) === 0) return cat;
  const here = { x: cat.x, y: cat.y };
  if (cat.hunter || cat.chase > 0 || at(cat) <= def.sight) {
    const chase = (cat.chase || (cat.hunter ? HUNT_STEPS : def.chase) + 1) - 1;
    const best = next.reduce((a, b) => (at(b) < at(a) ? b : a));
    // 빨라진 고양이도 쉬는 시간(초)은 그대로 두어, 그 사이에 빠져나갈 수 있게 합니다
    const huntRest = Math.round(HUNT_REST * def.catMs / catStepMs(def, 0));
    return { ...cat, ...best, chase, rest: chase > 0 ? 0 : cat.hunter ? huntRest : def.rest, from: here };
  }
  const forward = next.filter((p) => p.x !== cat.from?.x || p.y !== cat.from?.y);
  const pool = forward.length ? forward : next;
  return { ...cat, ...pool[Math.floor(random() * pool.length)], chase: 0, rest: 0, from: here };
}
