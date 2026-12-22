"use client";
import { Sprite } from '@/components/Sprite';
import { Stage } from '@/components/Stage';
import { useLang } from '@/components/LanguageProvider';
import { UI_ASSETS } from '@/lib/games';
import { TEAM_CAPTAINS, TEAM_LEADS, TEAM_MEMBERS } from '@/lib/team';

/** 팀 소개: 칠판에 분필로 적은 명단 */
export default function TeamPage() {
  const { t } = useLang();
  const titled = (list: typeof TEAM_LEADS) => list.map((p) => (
    <li key={p.name}><small>{t.teamRole[p.role]}</small>{p.name}</li>
  ));
  return (
    <Stage bg={UI_ASSETS.chalkboard}>
      <div className="team">
        <h1><Sprite src="/sprites/fx/heart.webp" className="team-heart" />{t.teamTitle}<Sprite src="/sprites/fx/heart.webp" className="team-heart" /></h1>
        <ul className="team-leads">{titled(TEAM_LEADS)}</ul>
        <ul className="team-leads captains">{titled(TEAM_CAPTAINS)}</ul>
        <h2>{t.teamMembers}</h2>
        <ul className="team-members">{TEAM_MEMBERS.map((n) => <li key={n}>{n}</li>)}</ul>
      </div>
    </Stage>
  );
}
