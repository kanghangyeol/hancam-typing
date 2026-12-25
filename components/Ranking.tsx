"use client";
import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { getBrowserSupabase } from '@/lib/supabase/client';
import { UI_ASSETS, type GameKey } from '@/lib/games';
import { recordText } from '@/lib/goals';
import { Confetti } from './Effects';
import { useLang } from './LanguageProvider';
import { SPRITE, FramedFace, Sprite } from './Sprite';
import { Stage } from './Stage';

type RankItem = { rank: number; student_id: string; student_name: string; avatar_id: string; score: number; at?: string; games?: number; sec?: number; accuracy?: number };

/** 순위를 불러오고, 새 기록이 저장되면 스스로 다시 불러옵니다. refresh가 바뀌면 바로 새로 읽습니다. */
export function useRanking(query: string, refresh = '') {
  const [rows, setRows] = useState<RankItem[]>([]);
  const [me, setMe] = useState<RankItem | null>(null);
  const [state, setState] = useState<'loading' | 'ok' | 'error'>('loading');
  const [live, setLive] = useState(false);
  const now = useRef(query); now.current = query;

  const load = useCallback(async (fresh = false) => {
    const asked = now.current;
    try {
      const r = await fetch(`/api/rankings?${asked}${fresh ? '&fresh=1' : ''}`, { cache: 'no-store' });
      if (!r.ok) throw new Error('api');
      const d = (await r.json()) as { rankings: RankItem[]; me: RankItem | null };
      if (now.current === asked) { setRows(d.rankings); setMe(d.me); setState('ok'); }
    } catch { if (now.current === asked) setState((s) => (s === 'ok' ? s : 'error')); }
  }, []);

  useEffect(() => { setRows([]); setMe(null); setState('loading'); }, [query]);
  useEffect(() => { void load(Boolean(refresh)); }, [query, refresh, load]);

  // 실시간 연결이 되어 있으면 가끔만, 아니면(타자 기록 포함) 자주 읽습니다
  useEffect(() => {
    const poll = setInterval(() => { if (!document.hidden) void load(); }, live ? 25_000 : 6000);
    return () => clearInterval(poll);
  }, [live, load, query]);

  useEffect(() => {
    const game = new URLSearchParams(query).get('game');
    setLive(false);
    if (game === 'typing') return; // 타자 기록은 실시간 방송 대상이 아닙니다
    let stop = () => {}; let gone = false;
    let soon: ReturnType<typeof setTimeout> | null = null;
    void getBrowserSupabase().then((db) => {
      if (!db || gone) return;
      const channel = db.channel(`ranking-${Math.random().toString(36).slice(2)}`)
        // 보고 있는 게임의 새 기록만 받습니다
        .on('postgres_changes', { event: '*', schema: 'public', table: 'game_scores', ...(game === 'total' ? {} : { filter: `game_key=eq.${game}` }) }, () => {
          if (soon) clearTimeout(soon);
          soon = setTimeout(() => void load(), 300 + Math.random() * 900);
        })
        .subscribe((s) => { if (!gone) setLive(s === 'SUBSCRIBED'); });
      stop = () => void db.removeChannel(channel);
    }).catch(() => {});
    return () => { gone = true; if (soon) clearTimeout(soon); stop(); };
  }, [query, load]);
  return { rows, me, state, live };
}

const MEDAL = [SPRITE.medalGold, SPRITE.medalSilver, SPRITE.medalBronze];

/** 끝난 뒤 결과 화면: 내 기록과 별, 오른쪽에 실시간 순위 */
export function ResultScreen({ board, title, cleared, value, sub, stars, note, saved, onAgain, next, valueOf }: {
  board: string; title: string; cleared: boolean; value: string; sub?: string; stars: number; note: string; saved: boolean;
  onAgain: () => void; next: { label: string; href?: string; onClick?: () => void }; valueOf: (r: RankItem) => string;
}) {
  const { t } = useLang();
  const { rows, me, state } = useRanking(board, note);
  const TOP = 6;
  const list = rows.slice(0, TOP);
  if (me && me.rank > TOP) list[TOP - 1] = me;
  const place = { left: '64.9%', top: '87.4%', width: '23%', height: '10.6%' };
  const nextStyle = 'slot-btn text-[#5a3200] text-[3.4cqh] whitespace-nowrap';
  return (
    <Stage bg={UI_ASSETS.victory} variant="game" onBack={next.onClick}>
      {cleared && <Confetti count={34} />}
      <div className="relative h-full" data-result={cleared ? 'cleared' : 'partial'}>
        {/* 배경에 그려진 별 3개: 못 받은 별은 어두운 별로 덮습니다 */}
        {[{ x: 38.6, y: 18, s: 17 }, { x: 49.9, y: 12.8, s: 21 }, { x: 61.2, y: 18, s: 17 }].map((p, i) => i >= stars && (
          <span key={i} className="absolute pointer-events-none" style={{ left: `${p.x}%`, top: `${p.y}%`, transform: 'translate(-50%,-50%)' }}>
            <Sprite src={SPRITE.starEmpty} style={{ width: `${p.s}cqh`, height: `${p.s}cqh` }} />
          </span>
        ))}
        <span className="title-pill absolute left-[13%] top-[14.5%] -translate-y-1/2 font-black text-[2.8cqh] whitespace-nowrap">{title}</span>
        <div className="absolute left-1/2 top-[67.8%] -translate-x-1/2 -translate-y-1/2 center-box flex-col w-[40%] text-[#5a4632]">
          <span className={`font-black ${sub && note ? 'text-[4.2cqh]' : 'text-[4.8cqh]'} leading-tight whitespace-nowrap`}>{value}</span>
          {[sub, note].filter(Boolean).map((line) => <span key={line} className="font-bold text-[2cqh] whitespace-nowrap" style={{ lineHeight: 'var(--lh)' }}>{line}</span>)}
        </div>
        <button onClick={onAgain} className="slot-btn text-cream text-[3.6cqh] whitespace-nowrap" style={{ ...place, left: '35%' }}>{t.again}</button>
        {next.href
          ? <Link href={next.href} className={nextStyle} style={place}>{next.label}</Link>
          : <button onClick={next.onClick} className={nextStyle} style={place}>{next.label}</button>}
        <aside className="panel absolute right-[1.6%] top-[13%] w-[25.4%] h-[62%] flex flex-col gap-[0.7cqh] px-[0.8cqw] py-[1.1cqh] z-30" aria-live="polite">
          <h2 className="center-box gap-[0.5cqw] font-black text-[2.7cqh]" style={{ lineHeight: 'var(--lh)' }}>
            <Sprite src={SPRITE.trophy} className="w-[3.6cqh] h-[3.6cqh]" />{t.liveRank}<span className="live-dot" />
          </h2>
          {list.length === 0 && (
            <div className="flex-1 center-box flex-col gap-[1cqh] font-bold text-[2.2cqh] text-center">
              {state !== 'loading' && <Sprite src="/sprites/mascot/empty-ranking.webp" className="h-[15cqh] w-auto" />}
              {state === 'loading' ? t.loading : state === 'error' ? t.errGeneric : t.noRanking}
            </div>
          )}
          {list.map((r) => {
            const mine = r.student_id === me?.student_id;
            return (
              <div key={r.student_id} className={`rank-row ${mine ? 'mine' : ''}`}>
                <span className="w-[2.2cqw] shrink-0 center-box font-black text-[2.4cqh]">{r.rank <= 3 ? <Sprite src={MEDAL[r.rank - 1]} className="w-[4.2cqh] h-[4.2cqh]" /> : r.rank}</span>
                <FramedFace id={r.avatar_id} size={4.8} />
                <span className="flex-1 min-w-0 truncate font-bold text-[2.2cqh]" style={{ lineHeight: 'var(--lh)' }}>{r.student_name}</span>
                <span className="shrink-0 font-black text-[2.3cqh] tabular-nums whitespace-nowrap">{valueOf(r)}</span>
              </div>
            );
          })}
          {!saved && state === 'ok' && !me && (
            <Link href="/login" className="mt-auto center-box font-bold text-[1.9cqh] underline underline-offset-[0.5cqh] text-center" style={{ lineHeight: 'var(--lh)' }}>{t.loginForRank}</Link>
          )}
        </aside>
      </div>
    </Stage>
  );
}

export const gameValue = (game: GameKey, unit: string) => (r: RankItem) => recordText(game, r.score, unit);
/** 타자 순위: 타수 */
export const typingValue = (unit: string) => (r: RankItem) => `${r.score}${/^[a-zក-៿]/.test(unit) ? ' ' : ''}${unit}`;
