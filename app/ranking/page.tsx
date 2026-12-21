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
      <div className="h-full flex flex-col items-center px-[12%] py-[1%] gap-2">
        <h2 className="center-box title-shadow text-white font-black text-[clamp(22px,3.4vw,40px)]">
          <Sprite src={SPRITE.trophy} fallback="🏆" className="w-[5cqh] h-[5cqh] mr-2" />{t.ranking}
          <span className="ml-3 panel px-3 py-1 text-[clamp(11px,1.4vw,16px)]">
            {live === 'live' ? `🟢 ${t.liveRanking}` : live === 'polling' ? `🔄 ${t.pollingRanking}` : t.loading}
          </span>
        </h2>
        <div className="flex flex-wrap justify-center gap-2">
          {GAME_KEYS.map((key) => (
            <button key={key} onClick={() => setGame(key)}
              className={`game-btn ${game === key ? 'primary' : ''} text-[clamp(12px,1.5vw,18px)]`}>
              {GAMES[key].name[lang]}
            </button>
          ))}
        </div>
        <div className="panel w-full flex-1 min-h-0 overflow-auto p-3">
          {rows.length === 0 ? <p className="center-box py-8 font-bold">{loadError ? t.errGeneric : t.noRanking}</p> : (
            <table className="w-full text-center font-bold">
              <thead>
                <tr className="border-b-2 border-black/20">
                  <th className="py-1">{t.rank}</th>
                  <th className="py-1 text-left">{t.student}</th>
                  <th className="py-1">{t.combo}</th>
                  <th className="py-1">{t.score}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row, i) => (
                  <tr key={`${row.student_name}-${i}`} className="border-b border-black/10">
                    <td className="py-2 w-14">{i < 3 ? <Sprite src={[SPRITE.medalGold, SPRITE.medalSilver, SPRITE.medalBronze][i]} fallback={['🥇','🥈','🥉'][i]} className="w-8 h-8 inline-block" /> : i + 1}</td>
                    <td className="py-2 text-left"><span className="flex items-center gap-2"><AvatarImage id={row.avatar_id} className="w-9 h-9" />{row.student_name}</span></td>
                    <td className="py-2">×{row.max_combo}</td>
                    <td className="py-2">{row.score}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </Stage>
  );
}
