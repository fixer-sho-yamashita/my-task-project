'use client';
import { useState } from 'react';
import { useTournamentStore } from '@/store/tournamentStore';
import PDFImport from './PDFImport';

export default function SetupWizard() {
  const {
    tournamentName, setTournamentName,
    courts, addCourt, removeCourt,
    leagues, addLeague, removeLeague,
    teams, addTeam, removeTeam, updateTeamName,
    matches, generateMatches,
    setIsSetup,
    resetAll,
  } = useTournamentStore();

  const [step, setStep] = useState<'import' | 'manual'>('import');
  const [newCourtName, setNewCourtName] = useState('');
  const [newTeamNames, setNewTeamNames] = useState<Record<string, string>>({});
  const [editingTeam, setEditingTeam] = useState<string | null>(null);
  const [editName, setEditName] = useState('');

  const handleAddCourt = () => {
    if (!newCourtName.trim()) return;
    addCourt(newCourtName.trim());
    setNewCourtName('');
  };

  const handleAddTeam = (leagueId: string) => {
    const name = newTeamNames[leagueId]?.trim();
    if (!name) return;
    addTeam(name, leagueId);
    setNewTeamNames((prev) => ({ ...prev, [leagueId]: '' }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-indigo-800 mb-2">🏐 ドッジボール大会管理</h1>
          <p className="text-gray-600">大会をセットアップしましょう</p>
        </div>

        {/* Tournament Name */}
        <div className="bg-white rounded-2xl shadow-md p-6 mb-6">
          <h2 className="text-lg font-bold text-gray-700 mb-3">大会名</h2>
          <input
            className="w-full border border-gray-300 rounded-lg px-4 py-2 text-lg focus:outline-none focus:ring-2 focus:ring-indigo-400"
            value={tournamentName}
            onChange={(e) => setTournamentName(e.target.value)}
            placeholder="例: 令和6年度 春季ドッジボール大会"
          />
        </div>

        {/* PDF Import or Manual */}
        <div className="bg-white rounded-2xl shadow-md p-6 mb-6">
          <div className="flex gap-3 mb-4">
            <button
              className={`flex-1 py-2 rounded-lg font-medium transition-colors ${step === 'import' ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-600'}`}
              onClick={() => setStep('import')}
            >
              📄 PDFから読み込み
            </button>
            <button
              className={`flex-1 py-2 rounded-lg font-medium transition-colors ${step === 'manual' ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-600'}`}
              onClick={() => setStep('manual')}
            >
              ✏️ 手動で入力
            </button>
          </div>

          {step === 'import' && <PDFImport />}

          {step === 'manual' && (
            <div className="space-y-6">
              {/* Courts */}
              <div>
                <h3 className="font-bold text-gray-700 mb-3">コート設定</h3>
                <div className="flex gap-2 mb-3">
                  <input
                    className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400"
                    value={newCourtName}
                    onChange={(e) => setNewCourtName(e.target.value)}
                    placeholder="例: Aコート"
                    onKeyDown={(e) => e.key === 'Enter' && handleAddCourt()}
                  />
                  <button
                    onClick={handleAddCourt}
                    className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700"
                  >
                    追加
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {courts.map((c) => (
                    <div key={c.id} className="flex items-center gap-1 bg-indigo-50 border border-indigo-200 rounded-lg px-3 py-1">
                      <span className="text-indigo-800 font-medium">{c.name}</span>
                      <button
                        onClick={() => removeCourt(c.id)}
                        className="text-red-400 hover:text-red-600 ml-1"
                      >×</button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Leagues and Teams */}
              {courts.map((court) => {
                const courtLeagues = leagues.filter((l) => l.courtId === court.id);
                return (
                  <div key={court.id} className="border border-gray-200 rounded-xl p-4">
                    <h3 className="font-bold text-gray-700 mb-3">🏟️ {court.name}</h3>
                    <div className="flex gap-2 mb-3">
                      <input
                        className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                        placeholder="リーグ名（例: Aリーグ）"
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && e.currentTarget.value.trim()) {
                            addLeague(e.currentTarget.value.trim(), court.id);
                            e.currentTarget.value = '';
                          }
                        }}
                      />
                      <button
                        onClick={(e) => {
                          const input = e.currentTarget.previousElementSibling as HTMLInputElement;
                          if (input.value.trim()) {
                            addLeague(input.value.trim(), court.id);
                            input.value = '';
                          }
                        }}
                        className="bg-green-600 text-white px-3 py-2 rounded-lg text-sm hover:bg-green-700"
                      >
                        リーグ追加
                      </button>
                    </div>

                    {courtLeagues.map((league) => {
                      const leagueTeams = teams.filter((t) => t.leagueId === league.id);
                      return (
                        <div key={league.id} className="bg-gray-50 rounded-lg p-3 mb-3">
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-medium text-gray-700">{league.name}</span>
                            <button
                              onClick={() => removeLeague(league.id)}
                              className="text-red-400 hover:text-red-600 text-sm"
                            >
                              削除
                            </button>
                          </div>
                          <div className="flex flex-wrap gap-1 mb-2">
                            {leagueTeams.map((team) => (
                              <div key={team.id} className="flex items-center gap-1 bg-white border border-gray-300 rounded px-2 py-1 text-sm">
                                {editingTeam === team.id ? (
                                  <>
                                    <input
                                      className="w-24 border-b border-indigo-400 focus:outline-none text-sm"
                                      value={editName}
                                      onChange={(e) => setEditName(e.target.value)}
                                      onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                          updateTeamName(team.id, editName);
                                          setEditingTeam(null);
                                        }
                                        if (e.key === 'Escape') setEditingTeam(null);
                                      }}
                                      autoFocus
                                    />
                                    <button onClick={() => { updateTeamName(team.id, editName); setEditingTeam(null); }} className="text-green-500">✓</button>
                                  </>
                                ) : (
                                  <>
                                    <span
                                      className="cursor-pointer hover:text-indigo-600"
                                      onClick={() => { setEditingTeam(team.id); setEditName(team.name); }}
                                    >
                                      {team.name}
                                    </span>
                                    <button onClick={() => removeTeam(team.id)} className="text-red-400 hover:text-red-600">×</button>
                                  </>
                                )}
                              </div>
                            ))}
                          </div>
                          <div className="flex gap-2">
                            <input
                              className="flex-1 border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-400"
                              placeholder="チーム名"
                              value={newTeamNames[league.id] ?? ''}
                              onChange={(e) => setNewTeamNames((prev) => ({ ...prev, [league.id]: e.target.value }))}
                              onKeyDown={(e) => e.key === 'Enter' && handleAddTeam(league.id)}
                            />
                            <button
                              onClick={() => handleAddTeam(league.id)}
                              className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700"
                            >
                              追加
                            </button>
                            {leagueTeams.length >= 2 && (
                              <button
                                onClick={() => generateMatches(league.id)}
                                className="bg-orange-500 text-white px-3 py-1 rounded text-sm hover:bg-orange-600"
                              >
                                試合表生成
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-3 justify-center">
          <button
            onClick={resetAll}
            className="px-6 py-3 bg-gray-200 text-gray-700 rounded-xl font-medium hover:bg-gray-300"
          >
            リセット
          </button>
          <button
            onClick={() => setIsSetup(true)}
            disabled={teams.length === 0}
            className="px-8 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed shadow-lg"
          >
            大会を開始 →
          </button>
        </div>
      </div>
    </div>
  );
}
