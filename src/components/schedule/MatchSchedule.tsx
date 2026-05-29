'use client';
import { useState } from 'react';
import { useTournamentStore } from '@/store/tournamentStore';
import MatchResultModal from './MatchResultModal';
import type { Match } from '@/types';

interface AddMatchFormProps {
  leagueId: string;
  courtId: string;
  onClose: () => void;
}

function AddMatchForm({ leagueId, courtId, onClose }: AddMatchFormProps) {
  const { teams, matches, addMatch } = useTournamentStore();
  const leagueTeams = teams.filter((t) => t.leagueId === leagueId);
  const [t1Id, setT1Id] = useState('');
  const [t2Id, setT2Id] = useState('');

  const existingOrders = matches.filter((m) => m.leagueId === leagueId).map((m) => m.order);
  const nextOrder = existingOrders.length > 0 ? Math.max(...existingOrders) + 1 : 1;

  const handleAdd = () => {
    if (!t1Id || !t2Id || t1Id === t2Id) return;
    addMatch({ leagueId, courtId, round: 1, order: nextOrder, team1Id: t1Id, team2Id: t2Id });
    onClose();
  };

  return (
    <div className="border border-dashed border-indigo-300 rounded-xl p-4 bg-indigo-50/50 space-y-3">
      <p className="text-sm font-medium text-indigo-700">試合を追加</p>
      <div className="grid grid-cols-[1fr_auto_1fr] gap-2 items-center">
        <select
          className="border border-gray-300 rounded-lg px-2 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
          value={t1Id}
          onChange={(e) => setT1Id(e.target.value)}
        >
          <option value="">チームを選択</option>
          {leagueTeams.map((t) => (
            <option key={t.id} value={t.id}>{t.name}</option>
          ))}
        </select>
        <span className="text-gray-400 text-sm font-medium">vs</span>
        <select
          className="border border-gray-300 rounded-lg px-2 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
          value={t2Id}
          onChange={(e) => setT2Id(e.target.value)}
        >
          <option value="">チームを選択</option>
          {leagueTeams.map((t) => (
            <option key={t.id} value={t.id}>{t.name}</option>
          ))}
        </select>
      </div>
      <div className="flex gap-2">
        <button
          onClick={onClose}
          className="flex-1 py-1.5 text-sm bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200"
        >
          キャンセル
        </button>
        <button
          onClick={handleAdd}
          disabled={!t1Id || !t2Id || t1Id === t2Id}
          className="flex-1 py-1.5 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-40"
        >
          追加
        </button>
      </div>
    </div>
  );
}

export default function MatchSchedule() {
  const { courts, leagues, teams, matches, removeMatch, generateMatches } = useTournamentStore();
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);
  const [activeCourtId, setActiveCourtId] = useState<string>(courts[0]?.id ?? '');
  const [addingMatchLeagueId, setAddingMatchLeagueId] = useState<string | null>(null);

  const getTeamName = (id: string) => teams.find((t) => t.id === id)?.name ?? id;

  const activeCourt = courts.find((c) => c.id === activeCourtId);
  const courtLeagues = leagues.filter((l) => l.courtId === activeCourtId);
  const courtMatches = matches.filter((m) => m.courtId === activeCourtId);

  return (
    <div className="space-y-4">
      {/* Court tabs */}
      {courts.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {courts.map((c) => (
            <button
              key={c.id}
              onClick={() => setActiveCourtId(c.id)}
              className={`flex-shrink-0 px-4 py-2 rounded-lg font-medium transition-colors ${activeCourtId === c.id ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
            >
              {c.name}
            </button>
          ))}
        </div>
      )}

      {/* Summary */}
      {activeCourt && (
        <div className="bg-indigo-50 rounded-xl px-4 py-3 flex items-center justify-between">
          <span className="font-bold text-indigo-800">{activeCourt.name}</span>
          <span className="text-sm text-indigo-600">
            {courtMatches.filter((m) => m.status === 'completed').length} / {courtMatches.length} 試合完了
          </span>
        </div>
      )}

      {courtLeagues.map((league) => {
        const leagueTeams = teams.filter((t) => t.leagueId === league.id);
        const leagueMatches = courtMatches
          .filter((m) => m.leagueId === league.id)
          .sort((a, b) => a.order - b.order);

        return (
          <div key={league.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="bg-gradient-to-r from-indigo-500 to-blue-500 px-4 py-3 flex items-center justify-between">
              <h3 className="text-white font-bold">{league.name}</h3>
              <div className="flex gap-2">
                <button
                  onClick={() => setAddingMatchLeagueId(addingMatchLeagueId === league.id ? null : league.id)}
                  className="text-xs bg-white/20 text-white px-2 py-1 rounded hover:bg-white/30 transition-colors"
                >
                  + 試合追加
                </button>
                {leagueTeams.length >= 2 && (
                  <button
                    onClick={() => generateMatches(league.id)}
                    className="text-xs bg-white/20 text-white px-2 py-1 rounded hover:bg-white/30 transition-colors"
                  >
                    総当たり生成
                  </button>
                )}
              </div>
            </div>

            <div className="p-3 space-y-2">
              {addingMatchLeagueId === league.id && (
                <AddMatchForm
                  leagueId={league.id}
                  courtId={league.courtId}
                  onClose={() => setAddingMatchLeagueId(null)}
                />
              )}

              {leagueMatches.length === 0 && addingMatchLeagueId !== league.id ? (
                <p className="text-gray-400 text-sm text-center py-4">
                  試合がありません。「総当たり生成」または「試合追加」で作成してください
                </p>
              ) : (
                <div className="divide-y divide-gray-50">
                  {leagueMatches.map((match, idx) => {
                    const t1Name = getTeamName(match.team1Id);
                    const t2Name = getTeamName(match.team2Id);
                    const isCompleted = match.status === 'completed';
                    const result = match.result;

                    return (
                      <div
                        key={match.id}
                        className={`px-3 py-3 flex items-center gap-3 rounded-lg ${isCompleted ? 'bg-green-50/50' : 'hover:bg-gray-50'} transition-colors`}
                      >
                        <span className="text-xs text-gray-400 w-4 text-right flex-shrink-0">{idx + 1}</span>
                        <div
                          className="flex-1 grid grid-cols-[1fr_auto_1fr] gap-2 items-center cursor-pointer"
                          onClick={() => setSelectedMatch(match)}
                        >
                          <div className="text-right">
                            <span className={`font-medium text-sm ${result?.winnerId === match.team1Id ? 'text-blue-700 font-bold' : 'text-gray-700'}`}>
                              {t1Name}
                            </span>
                            {isCompleted && (
                              <div className="text-xs text-gray-400">
                                内{result?.team1InField} 外{result?.team1OutField}
                              </div>
                            )}
                          </div>
                          <div className="text-center flex flex-col items-center">
                            {isCompleted ? (
                              <span className="text-xs font-bold px-2 py-0.5 rounded bg-gray-100 text-gray-600">
                                {result?.winnerId === null ? '引分' :
                                 result?.winnerId === match.team1Id ? '← 勝' : '勝 →'}
                              </span>
                            ) : (
                              <span className="text-gray-300 text-xs">vs</span>
                            )}
                          </div>
                          <div className="text-left">
                            <span className={`font-medium text-sm ${result?.winnerId === match.team2Id ? 'text-red-700 font-bold' : 'text-gray-700'}`}>
                              {t2Name}
                            </span>
                            {isCompleted && (
                              <div className="text-xs text-gray-400">
                                内{result?.team2InField} 外{result?.team2OutField}
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-1 flex-shrink-0">
                          {isCompleted ? (
                            <span
                              className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium cursor-pointer"
                              onClick={() => setSelectedMatch(match)}
                            >
                              完了
                            </span>
                          ) : (
                            <span
                              className="text-xs bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full font-medium cursor-pointer"
                              onClick={() => setSelectedMatch(match)}
                            >
                              入力
                            </span>
                          )}
                          <button
                            onClick={() => removeMatch(match.id)}
                            className="text-gray-300 hover:text-red-400 text-lg leading-none ml-1"
                            title="削除"
                          >
                            ×
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        );
      })}

      {courts.length === 0 && (
        <div className="text-center py-16 text-gray-400">
          <p className="text-4xl mb-3">🏟️</p>
          <p>コートが登録されていません</p>
          <p className="text-sm mt-1">設定からコートを追加してください</p>
        </div>
      )}

      {selectedMatch && (
        <MatchResultModal
          match={selectedMatch}
          onClose={() => setSelectedMatch(null)}
        />
      )}
    </div>
  );
}
