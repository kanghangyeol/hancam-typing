"use client";
import { useState } from 'react';
import { Butterflies } from '@/components/Butterflies';
import { Stage } from '@/components/Stage';
import { useLang } from '@/components/LanguageProvider';
import { GAME_KEYS, GAMES, UI_ASSETS, type GameKey } from '@/lib/games';
import { SPRITE, Sprite, FramedFace } from '@/components/Sprite';
import { useRanking } from '@/components/Ranking';
import { recordText } from '@/lib/goals';
import { whenText } from '@/lib/when';

type Board = GameKey | 'total' | 'typing';
const BOARDS: Board[] = ['total', ...GAME_KEYS, 'typing'];

/** 배경 명단 6줄의 세로 중심(%) */
const ROW_Y = [26.9, 38.3, 49.7, 60.8, 71.6, 82.3];

export default function RankingPage() {
  const { lang, t } = useLang();
  const [game, setGame] = useState<Board>('total');
  const { rows: all, me, state, live } = useRanking(`game=${game}`);
  // 6등 밖이면 마지막 줄에 내 순위를 보여줍니다
  const rows = all.slice(0, 6);
  if (me && me.rank > 6) rows[5] = me;

  const name = (key: Board) => (key === 'total' ? t.rankTotal : key === 'typing' ? t.practice : GAMES[key].name[lang]);

  return (
    <Stage bg={UI_ASSETS.leaderboard}>
      <Butterflies at="ranking" />
      <div className="relative h-full">
        {/* 순위 고르기: 타자 연습과 같은 왼쪽 세로 목록, 맨 위가 전체 순위 */}
        <nav className="side-list on-board" aria-label={t.ranking} style={{ left: '5.2%', top: '24%', width: '16.8%', height: '59%' }}>
          {BOARDS.map((key) => (
            <button key={key} aria-pressed={game === key} onClick={() => { setGame(key); }}
              className={`game-btn compact ${game === key ? 'primary' : ''} text-[2.1cqh]`}>
              {key === 'total' && <Sprite src={SPRITE.crown} className="w-[3.2cqh] h-[3.2cqh] mr-[0.4cqw]" />}
              <span className="fit">{name(key)}</span>
            </button>
          ))}
        </nav>
        {/* 지금 보는 순위 이름: 위쪽 금색 이름판 */}
        <h2 className="absolute left-[55.7%] top-[11.4%] -translate-x-1/2 -translate-y-1/2 w-[33%] h-[10.4%] flex items-center justify-center gap-[0.8cqw] text-[#4a3018] z-10">
          <Sprite src={SPRITE.trophy} className="w-[5.6cqh] h-[5.6cqh] shrink-0" />
          <span className="flex flex-col items-center">
            <span className="font-black text-[3.3cqh] whitespace-nowrap" style={{ lineHeight: 'var(--lh)' }}>{name(game)}{live && <span className="live-dot" title={t.liveRanking} />}</span>
            <span className="font-bold text-[1.8cqh] opacity-90 whitespace-nowrap" style={{ lineHeight: 'var(--lh)' }}>{game === 'total' ? t.rankTotalHint : game === 'typing' ? t.rankTyping : t.rankFast}</span>
          </span>
        </h2>
        {rows.length === 0 && (
          <div className="panel absolute left-[55.7%] top-[52%] -translate-x-1/2 -translate-y-1/2 center-box flex-col gap-[1cqh] px-[3cqw] py-[1.6cqh] font-black text-[2.8cqh] whitespace-nowrap z-20">
            <Sprite src={state === 'error' ? '/sprites/mascot/empty-offline.webp' : '/sprites/mascot/empty-ranking.webp'} className="h-[24cqh] w-auto" />
            {state === 'loading' ? t.loading : state === 'error' ? t.errGeneric : t.noRanking}
          </div>
        )}
        {rows.map((row, i) => {
          const at = (x: number, w?: string) => ({ left: `${x}%`, top: `${ROW_Y[i]}%`, transform: 'translate(-50%,-50%)', width: w });
          return (
            <div key={row.student_id} className={`font-black ${me?.student_id === row.student_id ? 'text-[#b45309]' : 'text-[#4a3a26]'}`}>
              {i >= 3 && <span className="absolute center-box text-[3cqh]" style={at(33.5)}>{row.rank}</span>}
              <span className="absolute center-box" style={at(40.94)}>
                <FramedFace id={row.avatar_id} size={8.6} />
              </span>
              <span className="absolute flex items-center justify-between gap-[1cqw] text-[2.6cqh]" style={{ ...at(game === 'total' || game === 'typing' ? 59.6 : 57, game === 'total' || game === 'typing' ? '25%' : '20%'), lineHeight: 'var(--lh)' }}>
                <span className="flex flex-col min-w-0">
                  <span className="fit">{row.student_name}</span>
                  {row.at && <span className="text-[1.7cqh] font-bold text-[#8a6a45] whitespace-nowrap tabular-nums">{whenText(row.at, lang)}</span>}
                </span>
                <span className="text-[2.1cqh] text-[#8a6a45] shrink-0">{game === 'total' ? `${row.games ?? 0} ${t.gamesUnit}` : game === 'typing' ? `${t.accuracy} ${Math.round(row.accuracy ?? 0)}%` : ''}</span>
              </span>
              <span className="absolute center-box text-[3cqh] tabular-nums" style={{ ...at(78.8), transform: 'translate(-100%,-50%)' }}>{game === 'total' || game === 'typing' ? row.score : recordText(game, row.score, t.seconds)}</span>
            </div>
          );
        })}
      </div>
    </Stage>
  );
}
