"use client";
import { useCallback, useEffect, useRef, useState } from 'react';
import { Stage } from '@/components/Stage';
import { useLang } from '@/components/LanguageProvider';
import { GAME_KEYS, GAMES, UI_ASSETS, type GameKey } from '@/lib/games';
import { SPRITE, Sprite, AvatarImage } from '@/components/Sprite';
import { getBrowserSupabase } from '@/lib/supabase/client';

type Row = { student_name: string; avatar_id: string; score: number; max_combo: number };

export default function RankingPage() {
  const { lang, t } = useLang();
  const [game, setGame] = useState<GameKey>('monkey_coconut');
  const [rows, setRows] = useState<Row[]>([]);
  const [live, setLive] = useState<'live' | 'polling' | 'off'>('off');
  const [loadError, setLoadError] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const gameRef = useRef(game);
  gameRef.current = game;

  const load = useCallback(async (target: GameKey) => {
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

  return (
    <Stage bg={UI_ASSETS.leaderboard}>
      <div className="relative h-full">
        {/* 배경 보드 상단 칸 3개: 트로피 / 제목 / 실시간 상태 */}
        <span className="absolute center-box" style={{ left: '34%', top: '10.6%', transform: 'translate(-50%,-50%)', zIndex: 20 }}>
          <Sprite src={SPRITE.trophy} className="w-[4.6cqh] h-[4.6cqh]" />
        </span>
        <h2 className="absolute center-box font-black text-[#5a4632] text-[3.2cqh] whitespace-nowrap overflow-hidden z-20"
          style={{ left: '50.5%', top: '10.6%', width: '14.5%', transform: 'translate(-50%,-50%)' }}>
          {t.ranking}
        </h2>
        <span className="absolute center-box font-black text-[#5a4632] text-[1.8cqh] whitespace-nowrap overflow-hidden gap-[0.3cqw] z-20"
          style={{ left: '66.5%', top: '10.6%', width: '13.5%', transform: 'translate(-50%,-50%)' }}>
          <Sprite src={live === 'live' ? SPRITE.check : SPRITE.loading} className={`w-[2.2cqh] h-[2.2cqh] shrink-0 ${live === 'live' ? '' : 'veil-spinner'}`} />
          {live === 'live' ? t.liveRanking : live === 'polling' ? t.pollingRanking : t.loading}
        </span>
        {/* 게임 탭: 보드 너비 안에 한 줄로 */}
        <div className="absolute left-1/2 top-[3.4%] -translate-x-1/2 -translate-y-1/2 flex justify-center gap-[0.4cqw] w-[76%] z-20">
          {GAME_KEYS.map((key) => (
            <button key={key} onClick={() => setGame(key)}
              className={`game-btn compact flex-1 min-w-0 ${game === key ? 'primary' : ''} text-[1.75cqh] leading-tight whitespace-normal break-keep overflow-hidden`}
              style={{ height: '5.6cqh', padding: '0 .2em' }}>
              {GAMES[key].name[lang]}
            </button>
          ))}
        </div>
        {!loaded || rows.length === 0 ? (
          <div className="panel absolute left-1/2 top-[53%] -translate-x-1/2 -translate-y-1/2 w-[52.5%] h-[70cqh] center-box flex-col gap-[1.2cqh] z-20 px-[2cqw]">
            <Sprite src={loaded ? SPRITE.trophy : SPRITE.loading} className={`w-[8cqh] h-[8cqh] ${loaded ? '' : 'veil-spinner'}`} />
            <p className="center-box font-black text-[#5a4632] text-[3cqh] leading-snug">
              {!loaded ? t.loading : loadError ? t.errGeneric : t.noRanking}
            </p>
          </div>
        ) : rows.slice(0, 6).map((row, i) => (
          <div key={`${row.student_name}-${i}`} className="absolute flex items-center font-black text-[#4a3a26] text-[2.9cqh]"
            style={{ left: '50%', top: `${21 + i * 10.9}%`, transform: 'translate(-50%,-50%)', width: '50%' }}>
            <span className="center-box shrink-0" style={{ width: '21%' }}>
              <AvatarImage id={row.avatar_id} className="w-[6.4cqh] h-[6.4cqh]" />
            </span>
            <span className="flex-1 truncate center-box" style={{ justifyContent: 'flex-start', paddingLeft: '1cqw' }}>{row.student_name}</span>
            <span className="shrink-0 text-center" style={{ width: '16%' }}>×{row.max_combo}</span>
            <span className="shrink-0 text-right" style={{ width: '18%', paddingRight: '1.2cqw' }}>{row.score}</span>
          </div>
        ))}
      </div>
    </Stage>
  );
}
