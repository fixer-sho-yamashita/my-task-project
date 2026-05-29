'use client';
import { useState } from 'react';
import { useTournamentStore } from '@/store/tournamentStore';

export default function LeagueStandings() {
  const { leagues, teams, matches, getTeamStandings } = useTournamentStore();
  const [activeLeagueId, setActiveLeagueId] = useState<string>(leagues[0]?.id ?? '');

  const activeLeague = leagues.find((l) => l.id === activeLeagueId);
  const standings = activeLeague ? getTeamStandings(activeLeague.id) : [];
  const leagueTeams = teams.filter((t) => t.leagueId === activeLeagueId);
  const leagueMatches = matches.filter((m) => m.leagueId === activeLeagueId);

  const getResult = (team1Id: string, team2Id: string) => {
    const match = leagueMatches.find(
      (m) =>
        (m.team1Id === team1Id && m.team2Id === team2Id) ||
        (m.team1Id === team2Id && m.team2Id === team1Id)
    );
    if (!match || match.status !== 'completed' || !match.result) return null;

    const isTeam1Perspective = match.team1Id === team1Id;
    const winnerId = match.result.winnerId;
    if (winnerId === null) return '△';
    if (winnerId === team1Id) return '○';
    return '●';
  };

  const rankColors = ['bg-yellow-100 text-yellow-800', 'bg-gray-100 text-gray-700', 'bg-orange-100 text-orange-800'];

  return (
    <div className="space-y-4">
      {/* League tabs */}
      {leagues.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {leagues.map((l) => (
            <button
              key={l.id}
              onClick={() => setActiveLeagueId(l.id)}
              className={`flex-shrink-0 px-4 py-2 rounded-lg font-medium transition-colors ${activeLeagueId === l.id ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
            >
              {l.name}
            </button>
          ))}
        </div>
      )}

      {activeLeague ? (
        <>
          {/* 星取マトリックス */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="bg-gradient-to-r from-purple-500 to-indigo-500 px-4 py-3">
              <h3 className="text-white font-bold">{activeLeague.name} — 星取表</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="px-3 py-2 text-left text-gray-500 font-medium">チーム</th>
                    {leagueTeams.map((t) => (
                      <th key={t.id} className="px-2 py-2 text-center text-gray-500 font-medium min-w-[56px]">
                        <span className="block text-xs truncate max-w-[56px]">{t.name}</span>
                      </th>
                    ))}
                    <th className="px-2 py-2 text-center text-gray-500 font-medium">勝</th>
                    <th className="px-2 py-2 text-center text-gray-500 font-medium">敗</th>
                    <th className="px-2 py-2 text-center text-gray-500 font-medium">分</th>
                    <th className="px-2 py-2 text-center text-gray-500 font-medium">勝点</th>
                    <th className="px-2 py-2 text-center text-gray-500 font-medium">内野計</th>
                    <th className="px-2 py-2 text-center text-gray-500 font-medium">外野計</th>
                    <th className="px-2 py-2 text-center text-gray-500 font-medium">順位</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {(standings.length > 0 ? standings : leagueTeams.map((t) => ({
                    teamId: t.id,
                    teamName: t.name,
                    played: 0, wins: 0, losses: 0, draws: 0,
                    points: 0, totalInField: 0, totalOutField: 0, rank: 0,
                  }))).map((s, idx) => (
                    <tr key={s.teamId} className={`hover:bg-gray-50 ${idx % 2 === 0 ? '' : 'bg-gray-50/50'}`}>
                      <td className="px-3 py-2 font-medium text-gray-800 whitespace-nowrap">{s.teamName}</td>
                      {leagueTeams.map((t) => {
                        if (t.id === s.teamId) {
                          return (
                            <td key={t.id} className="px-2 py-2 text-center bg-gray-200 text-gray-400">
                              —
                            </td>
                          );
                        }
                        const result = getResult(s.teamId, t.id);
                        return (
                          <td key={t.id} className="px-2 py-2 text-center">
                            {result ? (
                              <span className={`font-bold text-base ${result === '○' ? 'text-blue-600' : result === '●' ? 'text-red-500' : 'text-yellow-600'}`}>
                                {result}
                              </span>
                            ) : (
                              <span className="text-gray-200">—</span>
                            )}
                          </td>
                        );
                      })}
                      <td className="px-2 py-2 text-center font-bold text-blue-600">{s.wins}</td>
                      <td className="px-2 py-2 text-center font-bold text-red-500">{s.losses}</td>
                      <td className="px-2 py-2 text-center text-yellow-600">{s.draws}</td>
                      <td className="px-2 py-2 text-center font-bold text-indigo-700">{s.points}</td>
                      <td className="px-2 py-2 text-center text-gray-600">{s.totalInField}</td>
                      <td className="px-2 py-2 text-center text-gray-600">{s.totalOutField}</td>
                      <td className="px-2 py-2 text-center">
                        {s.rank > 0 ? (
                          <span className={`inline-flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold ${rankColors[s.rank - 1] ?? 'bg-gray-50 text-gray-500'}`}>
                            {s.rank}
                          </span>
                        ) : (
                          <span className="text-gray-300">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Legend */}
          <div className="flex gap-4 text-xs text-gray-500 justify-end">
            <span><span className="font-bold text-blue-600">○</span> 勝</span>
            <span><span className="font-bold text-red-500">●</span> 負</span>
            <span><span className="font-bold text-yellow-600">△</span> 引分</span>
            <span>勝点: 勝=2pt、引分=1pt</span>
          </div>
        </>
      ) : (
        <div className="text-center py-16 text-gray-400">
          <p className="text-4xl mb-3">📊</p>
          <p>リーグが登録されていません</p>
        </div>
      )}
    </div>
  );
}
