/** 1:1 비치발리볼 규칙. 화면과 분리해 두어 자동으로 시험할 수 있습니다. 단위: 화면 폭 160, 높이 90. */
export const COURT = { ground: 67, left: 8, right: 152, net: 80, netTop: 45, ballR: 3.4 } as const;
const GRAVITY = 70; const JUMP = 62; const FALL = 150; const PLAYER_SPEED = 47;

export type Side = 'me' | 'foe';
type Player = { x: number; y: number; vy: number; dir: -1 | 0 | 1; hitAt: number; spike: boolean };
export type Volley = {
  t: number; me: Player; foe: Player;
  ball: { x: number; y: number; vx: number; vy: number; landX: number; last: Side; spike: boolean };
  phase: 'rally' | 'point'; pointAt: number; rally: number; winner: Side | null; aim: number; thinkAt: number; foeAttack: boolean;
};
export type Input = { left: boolean; right: boolean; jump: boolean };

const player = (x: number): Player => ({ x, y: COURT.ground, vy: 0, dir: 0, hitAt: -9, spike: false });
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/** 공을 sec초 뒤 tx에 떨어지게 보냅니다. 네트에 걸릴 것 같으면 더 높이 띄웁니다. */
function launch(s: Volley, tx: number, sec: number, by: Side, spike: boolean) {
  const b = s.ball; const landY = COURT.ground - COURT.ballR;
  for (let T = sec; T < 4; T += 0.05) {
    const vx = (tx - b.x) / T; const vy = (landY - b.y - 0.5 * GRAVITY * T * T) / T;
    const tn = (COURT.net - b.x) / vx;
    const crosses = tn > 0 && tn < T;
    if (crosses && b.y + vy * tn + 0.5 * GRAVITY * tn * tn > COURT.netTop - COURT.ballR - 1) continue;
    Object.assign(b, { vx, vy, landX: tx, last: by, spike });
    return;
  }
}

export function serve(s: Volley, random = Math.random) {
  s.phase = 'rally'; s.winner = null; s.rally = 0;
  s.me = player(40); s.foe = player(120);
  s.ball = { x: 118, y: 42, vx: 0, vy: 0, landX: 40, last: 'foe', spike: false };
  // 서브: 빠르게, 코트 앞뒤 아무 데나
  launch(s, 18 + random() * 44, 1.05, 'foe', false);
  s.foe.hitAt = s.t;
}

export function newVolley(random = Math.random): Volley {
  const s = { t: 0, phase: 'rally', pointAt: 0, winner: null, aim: 120, thinkAt: 0, foeAttack: false } as unknown as Volley;
  serve(s, random);
  return s;
}

function touch(s: Volley, p: Player, reach: number): boolean {
  if (s.t - p.hitAt < 0.35) return false;
  // 몸통부터 머리 위까지, 점프 중에는 팔이 닿는 만큼 넓게 봅니다
  const dy = s.ball.y - (p.y - 12); const dx = s.ball.x - p.x;
  return Math.abs(dx) < reach && dy > -14 && dy < 11;
}

/**
 * 얼마나 어려운지(1부터). 점수를 낼수록, 그리고 한 랠리에서 공을 주고받을수록 점점 올라갑니다.
 * 처음 몇 번은 쉽게 받아 넘길 수 있고, 랠리가 길어지면 상대가 빨라지고 실수가 줄어듭니다.
 */
export const hardness = (level: number, rally: number) => level + Math.min(rally, 6) * 0.35;

/** 한 순간(dt초)을 진행하고, 점수가 나면 이긴 쪽을 돌려줍니다. */
export function stepVolley(s: Volley, input: Input, dt: number, level: number, random = Math.random): Side | null {
  s.t += dt;
  if (s.phase === 'point') {
    for (const p of [s.me, s.foe]) { p.dir = 0; p.vy += FALL * dt; p.y = Math.min(COURT.ground, p.y + p.vy * dt); }
    if (s.t - s.pointAt > 0.9) serve(s, random);
    return null;
  }
  const { me, foe, ball } = s;
  me.dir = input.left === input.right ? 0 : input.left ? -1 : 1;
  me.x = clamp(me.x + me.dir * PLAYER_SPEED * dt, COURT.left, COURT.net - 9);
  if (input.jump && me.y >= COURT.ground) me.vy = -JUMP;

  // 상대: 공이 넘어오면 잠깐 생각한 뒤 낙하지점으로 달려갑니다. 점점 빨라집니다.
  const h = hardness(level, s.rally);
  const speed = Math.min(54, 30 + h * 4);
  const goal = ball.last === 'me' ? (s.t > s.thinkAt ? s.aim : foe.x) : 118;
  const gap = goal - foe.x;
  foe.dir = Math.abs(gap) < 1 ? 0 : gap < 0 ? -1 : 1;
  foe.x = clamp(foe.x + clamp(gap, -speed * dt, speed * dt), COURT.net + 9, COURT.right);
  if (ball.last === 'me' && s.foeAttack && foe.y >= COURT.ground && ball.vy > 0 && ball.y > 26 && ball.y < 36 && Math.abs(ball.x - foe.x) < 9) foe.vy = -JUMP * 0.8;
  for (const p of [me, foe]) {
    p.vy += FALL * dt; p.y += p.vy * dt;
    if (p.y >= COURT.ground) { p.y = COURT.ground; p.vy = 0; }
  }

  ball.x += ball.vx * dt; ball.y += ball.vy * dt + 0.5 * GRAVITY * dt * dt; ball.vy += GRAVITY * dt;

  if (ball.last === 'foe' && touch(s, me, 5.5)) {
    const spike = me.y < COURT.ground - 2.5;
    // 누르고 있는 방향으로 짧게·길게 보낼 수 있습니다
    const tx = me.dir < 0 ? 92 + random() * 8 : me.dir > 0 ? 136 + random() * 10 : 100 + random() * 36;
    me.hitAt = s.t; me.spike = spike;
    launch(s, tx, spike ? 0.75 : 1.3, 'me', spike);
    s.rally += 1;
    const hh = hardness(level, s.rally);
    s.foeAttack = random() < Math.min(0.97, 0.75 + hh * 0.08);
    s.thinkAt = s.t + Math.max(0.08, 0.3 - hh * 0.05);
    // 상대도 가끔 놓칩니다. 스파이크는 받기 더 어렵고, 점점 실수가 줄어듭니다.
    const slip = Math.max(0.01, 0.05 - hh * 0.015) + (spike ? Math.max(0.04, 0.1 - hh * 0.02) : 0);
    s.aim = ball.landX + (random() < slip ? (random() < 0.5 ? -13 : 13) : (random() - 0.5) * 6);
  } else if (ball.last === 'me' && touch(s, foe, 6)) {
    foe.hitAt = s.t; foe.spike = foe.y < COURT.ground - 2.5;
    // 점프해서 때리면 내가 없는 쪽으로 빠르게, 아니면 아무 데나 높이 넘깁니다
    const away = me.x < 40 ? 54 + random() * 16 : 11 + random() * 13;
    if (foe.spike) launch(s, away, Math.max(0.38, 0.62 - h * 0.06), 'foe', true);
    else launch(s, 12 + random() * 58, Math.max(0.75, 1.15 - h * 0.09), 'foe', false);
  }

  if (ball.y >= COURT.ground - COURT.ballR) {
    ball.y = COURT.ground - COURT.ballR; ball.vx = 0; ball.vy = 0;
    s.phase = 'point'; s.pointAt = s.t; s.winner = ball.x < COURT.net ? 'foe' : 'me';
    return s.winner;
  }
  return null;
}
