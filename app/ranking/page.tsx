"use client";
import { useCallback, useEffect, useRef, useState } from 'react';
import { Stage } from '@/components/Stage';
import { useLang } from '@/components/LanguageProvider';
import { GAME_KEYS, GAMES, UI_ASSETS, type GameKey } from '@/lib/games';
import { SPRITE, Sprite, AvatarImage } from '@/components/Sprite';
import { getBrowserSupabase } from '@/lib/supabase/client';

type Row = { student_name: string; avatar_id: string; score: number; max_combo?: number; games?: number };
type Board = GameKey | 'total';
const BOARDS: Board[] = ['total', ...GAME_KEYS];

/** 배경 명단 6줄의 세로 중심(%) */
const ROW_Y = [28.3, 39.9, 50.7, 61, 70.3, 79.2];

export default function RankingPage() {
  const { lang, t } = useLang();
  const [game, setGame] = useState<Board>('total');
  const [rows, setRows] = useState<Row[]>([]);
  const [live, setLive] = useState<'live' | 'polling' | 'off'>('off');
  const [loadError, setLoadError] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const gameRef = useRef(game);
  gameRef.current = game;

  const load = useCallback(async (target: Board) => {
    try {
      const r = await fetch(`/api/rankings?game=${target}`);
      if (!r.ok) throw new Error('api');
      const data = (await r.json()) as { rankings: Row[] };
      if (gameRef.current === target) { setRows(data.rankings); setLoadError(false); setLoaded(true); }
    } catch {
      if (gameRef.current === target) { setLoadError(true); setLoaded(true); }
    }
  }, []);

  useEffect(() => { void load(game); }, [game, load]);

  // Supabase Realtime 구독: game_scores 변경 시 자동 갱신. 실패하면 폴링 폴백.
  useEffect(() => {
    const supabase = getBrowserSupabase();
    let pollId: ReturnType<typeof setInterval> | null = null;
    const startPolling = () => {
      setLive('polling');
      if (!pollId) pollId = setInterval(() => void load(gameRef.current), 8000);
    };
    if (!supabase) {
      startPolling();
      return () => { if (pollId) clearInterval(pollId); };
    }
    const channel = supabase
      .channel('game-scores-ranking')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'game_scores' }, () => {
        void load(gameRef.current);
      })
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') setLive('live');
        else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') startPolling();
      });
    // 구독이 조용히 실패하는 경우를 대비한 안전 폴링(30초)
    const safety = setInterval(() => void load(gameRef.current), 30000);
    return () => {
      void supabase.removeChannel(channel);
      if (pollId) clearInterval(pollId);
      clearInterval(safety);
    };
  }, [load]);

  const name = (key: Board) => (key === 'total' ? t.rankTotal : GAMES[key].name[lang]);

  return (
    <Stage bg={UI_ASSETS.leaderboard}>
      <div className="relative h-full">
        <h2 className="title-pill absolute left-1/2 top-[5.2%] -translate-x-1/2 -translate-y-1/2 font-black text-[3.6cqh] whitespace-nowrap z-20">
          <Sprite src={SPRITE.trophy} className="w-[4.4cqh] h-[4.4cqh]" />{t.ranking}
          <span className="text-[2cqh] font-bold opacity-80">{live === 'live' ? t.liveRanking : live === 'polling' ? t.pollingRanking : t.loading}</span>
        </h2>
        {/* 순위 고르기: 타자 연습과 같은 왼쪽 세로 목록, 맨 위가 전체 순위 */}
        <nav className="side-list" aria-label={t.ranking} style={{ left: '1.6%', top: '14%', width: '18.4%', height: '68%' }}>
          {BOARDS.map((key) => (
            <button key={key} aria-pressed={game === key} onClick={() => { if (key !== game) { setRows([]); setLoaded(false); setGame(key); } }}
              className={`game-btn compact ${game === key ? 'primary' : ''} text-[2.1cqh]`}>
              {key === 'total' && <Sprite src={SPRITE.crown} className="w-[3.2cqh] h-[3.2cqh] mr-[0.4cqw]" />}
              <span className="fit">{name(key)}</span>
            </button>
          ))}
        </nav>
        {/* 지금 보는 순위 이름: 배경에 그려진 탭 3칸 자리 */}
        <div className="absolute left-1/2 top-[15.2%] -translate-x-1/2 -translate-y-1/2 w-[50.5%] h-[10.4%] flex flex-col items-center justify-center rounded-[1cqh] bg-[#6f6573] text-cream z-10">
          <span className="font-black text-[3cqh]" style={{ lineHeight: 'var(--lh)' }}>{name(game)}</span>
          {game === 'total' && <span className="font-bold text-[1.9cqh] opacity-90" style={{ lineHeight: 'var(--lh)' }}>{t.rankTotalHint}</span>}
        </div>
        {rows.length === 0 && (
          <div className="panel absolute left-1/2 top-[52%] -translate-x-1/2 -translate-y-1/2 center-box flex-col gap-[1cqh] px-[3cqw] py-[1.6cqh] font-black text-[2.8cqh] whitespace-nowrap z-20">
            <Sprite src={loadError ? '/sprites/mascot/empty-offline.webp' : '/sprites/mascot/empty-ranking.webp'} className="h-[24cqh] w-auto" />
            {!loaded ? t.loading : loadError ? t.errGeneric : t.noRanking}
          </div>
        )}
        {rows.slice(0, 6).map((row, i) => {
          const at = (x: number, w?: string) => ({ left: `${x}%`, top: `${ROW_Y[i]}%`, transform: 'translate(-50%,-50%)', width: w });
          return (
            <div key={`${row.student_name}-${i}`} className="font-black text-[#4a3a26]">
              {i >= 3 && <span className="absolute center-box text-[3cqh]" style={at(29.8)}>{i + 1}</span>}
              <span className="absolute center-box" style={at(38)}>
                <AvatarImage id={row.avatar_id} className={i < 3 ? 'w-[8.4cqh] h-[8.4cqh]' : 'w-[7cqh] h-[7cqh]'} />
              </span>
              <span className="absolute flex items-center justify-between gap-[1cqw] text-[2.6cqh]" style={{ ...at(54.6, '21%'), lineHeight: 'var(--lh)' }}>
                <span className="fit">{row.student_name}</span>
                <span className="text-[2.1cqh] text-[#8a6a45] shrink-0">{game === 'total' ? `${row.games ?? 0} ${t.gamesUnit}` : `${t.combo} ${row.max_combo ?? 0}`}</span>
              </span>
              <span className="absolute center-box text-[3cqh] tabular-nums" style={at(70.4, '7%')}>{row.score}</span>
            </div>
          );
        })}
      </div>
    </Stage>
  );
}
