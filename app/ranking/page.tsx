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
  const gameRef = useRef(game);
  gameRef.current = game;

  const load = useCallback(async (target: GameKey) => {
    try {
      const r = await fetch(`/api/rankings?game=${target}`);
      if (!r.ok) throw new Error('api');
      const data = (await r.json()) as { rankings: Row[] };
      if (gameRef.current === target) { setRows(data.rankings); setLoadError(false); }
    } catch {
      if (gameRef.current === target) setLoadError(true);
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
        <h2 className="absolute left-1/2 top-[7%] -translate-x-1/2 -translate-y-1/2 center-box font-black text-white title-shadow text-[4.4cqh] whitespace-nowrap gap-2">
          <Sprite src={SPRITE.trophy} fallback="🏆" className="w-[5cqh] h-[5cqh]" />{t.ranking}
          <span className="text-[2cqh] flex items-center gap-1"><Sprite src={live === 'live' ? SPRITE.check : SPRITE.loading} className={`w-[2.6cqh] h-[2.6cqh] ${live === 'live' ? '' : 'veil-spinner'}`} />{live === 'live' ? t.liveRanking : live === 'polling' ? t.pollingRanking : t.loading}</span>
        </h2>
        <div className="absolute left-1/2 top-[13.8%] -translate-x-1/2 -translate-y-1/2 flex flex-wrap justify-center gap-[0.6cqw] w-[92%] z-20">
          {GAME_KEYS.map((key) => (
            <button key={key} onClick={() => setGame(key)}
              className={`game-btn compact w-[12.4cqw] ${game === key ? 'primary' : ''} text-[2.05cqh]`}>
              {GAMES[key].name[lang]}
            </button>
          ))}
        </div>
        {rows.length === 0 ? (
          <p className="absolute left-1/2 top-[52%] -translate-x-1/2 -translate-y-1/2 center-box font-black text-[#5a4632] text-[3cqh] whitespace-nowrap">
            {loadError ? t.errGeneric : t.noRanking}
          </p>
        ) : rows.slice(0, 5).map((row, i) => (
          <div key={`${row.student_name}-${i}`} className="absolute flex items-center font-black text-[#4a3a26] text-[2.9cqh]"
            style={{ left: '50%', top: `${30 + i * 11.5}%`, transform: 'translate(-50%,-50%)', width: '38%' }}>
            <span className="w-[12%] center-box">
              {i < 3
                ? <Sprite src={[SPRITE.medalGold, SPRITE.medalSilver, SPRITE.medalBronze][i]} fallback={['🥇', '🥈', '🥉'][i]} className="w-[4.6cqh] h-[4.6cqh]" />
                : i + 1}
            </span>
            <AvatarImage id={row.avatar_id} className="w-[5.4cqh] h-[5.4cqh] mx-[0.8cqw]" />
            <span className="flex-1 truncate">{row.student_name}</span>
            <span className="w-[18%] text-center">×{row.max_combo}</span>
            <span className="w-[22%] text-right">{row.score}</span>
          </div>
        ))}
      </div>
    </Stage>
  );
}
