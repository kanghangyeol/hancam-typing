"use client";
import { useEffect, useState } from 'react';
import { Stage } from '@/components/Stage';
import { useLang } from '@/components/LanguageProvider';
import { GAME_KEYS, GAMES, UI_ASSETS, type GameKey } from '@/lib/games';

type Row = { student_name: string; avatar_id: string; score: number; max_combo: number };
const DEMO: Row[] = [
  { student_name: 'Sophea', avatar_id: '🐵', score: 1250, max_combo: 14 },
  { student_name: 'Dara', avatar_id: '🐘', score: 1080, max_combo: 11 },
  { student_name: 'Malis', avatar_id: '🌸', score: 940, max_combo: 9 },
  { student_name: 'Vannak', avatar_id: '⚽', score: 820, max_combo: 8 },
  { student_name: 'Chanthou', avatar_id: '🦋', score: 760, max_combo: 7 },
];

export default function RankingPage() {
  const { lang, t } = useLang();
  const [game, setGame] = useState<GameKey>('monkey_coconut');
  const [rows, setRows] = useState<Row[]>([]);
  const [demo, setDemo] = useState(false);

  useEffect(() => {
    let alive = true;
    fetch(`/api/rankings?game=${game}`)
      .then(async (r) => {
        if (!r.ok) throw new Error('api');
        const data = (await r.json()) as { rankings: Row[] };
        if (alive) { setRows(data.rankings); setDemo(false); }
      })
      .catch(() => { if (alive) { setRows(DEMO); setDemo(true); } });
    return () => { alive = false; };
  }, [game]);

  return (
    <Stage bg={UI_ASSETS.leaderboard}>
      <div className="h-full flex flex-col items-center px-[14%] py-[1%] gap-2">
        <h2 className="center-box title-shadow text-white font-black text-[clamp(22px,3.4vw,40px)]">{t.ranking}</h2>
        <div className="flex flex-wrap justify-center gap-2">
          {GAME_KEYS.map((key) => (
            <button key={key} onClick={() => setGame(key)}
              className={`game-btn ${game === key ? 'primary' : ''} text-[clamp(12px,1.5vw,18px)]`}>
              {GAMES[key].name[lang]}
            </button>
          ))}
        </div>
        <div className="panel w-full flex-1 min-h-0 overflow-auto p-3">
          {demo && <p className="center-box text-sm opacity-70 pb-2">{t.demoNotice}</p>}
          {rows.length === 0 ? <p className="center-box py-8">{t.noRanking}</p> : (
            <table className="w-full text-center font-bold">
              <tbody>
                {rows.map((row, i) => (
                  <tr key={`${row.student_name}-${i}`} className="border-b border-black/10">
                    <td className="py-2 w-14">{['🥇', '🥈', '🥉'][i] ?? i + 1}</td>
                    <td className="py-2 text-left">{row.avatar_id} {row.student_name}</td>
                    <td className="py-2">{t.combo} {row.max_combo}</td>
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
