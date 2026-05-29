'use client';
import { useState } from 'react';
import { useTournamentStore } from '@/store/tournamentStore';
import type { TournamentMatch } from '@/types';
import Modal from '@/components/ui/Modal';

export default function TournamentBracket() {
  const { bracket, teams, generateBracketFromLeagues, updateBracketMatch } = useTournamentStore();
  const [editingMatch, setEditingMatch] = useState<TournamentMatch | null>(null);
  const [editData, setEditData] = useState<Partial<TournamentMatch>>({});

  const getTeamName = (id: string | null) => {
    if (!id) return '未定';
    return teams.find((t) => t.id === id)?.name ?? '未定';
  };

  const openEdit = (match: TournamentMatch) => {
    setEditingMatch(match);
    setEditData({ ...match });
  };

  const saveEdit = () => {
    if (!editingMatch) return;
    updateBracketMatch(editingMatch.id, editData);

    // Auto-propagate winner to next round slot
    if (editData.winnerId) {
      const roundIdx = editingMatch.round;
      const nextRound = bracket.rounds[roundIdx + 1];
      if (nextRound) {
        const nextMatchIdx = Math.floor(editingMatch.position / 2);
        const nextMatch = nextRound.matches[nextMatchIdx];
        if (nextMatch) {
          const isTeam1Slot = editingMatch.position % 2 === 0;
          updateBracketMatch(nextMatch.id, {
            [isTeam1Slot ? 'team1Id' : 'team2Id']: editData.winnerId,
          });
        }
      }
    }

    setEditingMatch(null);
    setEditData({});
  };

  const numInput = (
    value: number | null,
    onChange: (v: number) => void,
    label: string
  ) => (
    <div className="flex flex-col items-center">
      <span className="text-xs text-gray-500 mb-1">{label}</span>
      <div className="flex items-center gap-1">
        <button
          className="w-6 h-6 rounded bg-gray-200 hover:bg-gray-300 font-bold text-sm"
          onClick={() => onChange(Math.max(0, (value ?? 0) - 1))}
        >−</button>
        <input
          type="number"
          min={0}
          max={99}
          value={value ?? ''}
          onChange={(e) => onChange(Math.max(0, Number(e.target.value)))}
          className="w-10 text-center border border-gray-300 rounded py-1 text-sm font-bold"
        />
        <button
          className="w-6 h-6 rounded bg-gray-200 hover:bg-gray-300 font-bold text-sm"
          onClick={() => onChange((value ?? 0) + 1)}
        >+</button>
      </div>
    </div>
  );

  if (bracket.rounds.length === 0) {
    return (
      <div className="text-center py-16">
        <p className="text-4xl mb-4">🏆</p>
        <p className="text-gray-500 mb-2">トーナメント表はまだ生成されていません</p>
        <p className="text-sm text-gray-400 mb-6">予選の結果をもとに上位チームを自動配置します</p>
        <button
          onClick={generateBracketFromLeagues}
          className="px-6 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 shadow-lg"
        >
          トーナメント表を自動生成
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-gray-700">決勝トーナメント</h2>
        <button
          onClick={generateBracketFromLeagues}
          className="px-4 py-2 bg-orange-500 text-white rounded-lg text-sm font-medium hover:bg-orange-600"
        >
          予選結果から再生成
        </button>
      </div>

      {/* Bracket display */}
      <div className="overflow-x-auto pb-4">
        <div className="flex gap-6 min-w-max">
          {bracket.rounds.map((round, roundIdx) => (
            <div key={roundIdx} className="flex flex-col" style={{ minWidth: '180px' }}>
              <div className="text-center text-sm font-bold text-indigo-700 pb-2 mb-4 border-b border-indigo-100">
                {round.name}
              </div>
              <div
                className="flex flex-col flex-1 justify-around"
                style={{ gap: `${Math.pow(2, roundIdx) * 8}px` }}
              >
                {round.matches.map((match) => {
                  const t1Name = getTeamName(match.team1Id);
                  const t2Name = getTeamName(match.team2Id);

                  return (
                    <div
                      key={match.id}
                      className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden cursor-pointer hover:border-indigo-300 hover:shadow-md transition-all"
                      onClick={() => openEdit(match)}
                    >
                      <div className={`px-3 py-2.5 flex items-center justify-between gap-2 border-b border-gray-100 ${match.winnerId === match.team1Id && match.team1Id ? 'bg-green-50' : ''}`}>
                        <span className={`text-sm font-medium truncate ${match.winnerId === match.team1Id && match.team1Id ? 'text-green-700 font-bold' : match.team1Id ? 'text-gray-800' : 'text-gray-300 italic'}`}>
                          {t1Name}
                        </span>
                        {match.winnerId === match.team1Id && match.team1Id && (
                          <span className="text-xs text-green-600 font-bold flex-shrink-0">勝</span>
                        )}
                      </div>
                      <div className={`px-3 py-2.5 flex items-center justify-between gap-2 ${match.winnerId === match.team2Id && match.team2Id ? 'bg-green-50' : ''}`}>
                        <span className={`text-sm font-medium truncate ${match.winnerId === match.team2Id && match.team2Id ? 'text-green-700 font-bold' : match.team2Id ? 'text-gray-800' : 'text-gray-300 italic'}`}>
                          {t2Name}
                        </span>
                        {match.winnerId === match.team2Id && match.team2Id && (
                          <span className="text-xs text-green-600 font-bold flex-shrink-0">勝</span>
                        )}
                      </div>
                      {!match.winnerId && (
                        <div className="text-center text-[10px] text-gray-300 py-0.5 bg-gray-50">
                          タップして結果入力
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}

          {/* Champion display */}
          {bracket.rounds.length > 0 && (() => {
            const lastRound = bracket.rounds[bracket.rounds.length - 1];
            const finalMatch = lastRound?.matches[0];
            const champion = finalMatch?.winnerId;
            if (!champion) return null;
            return (
              <div className="flex flex-col items-center justify-around" style={{ minWidth: '120px' }}>
                <div className="text-center text-sm font-bold text-yellow-700 pb-2 mb-4 border-b border-yellow-100 w-full">
                  優勝
                </div>
                <div className="text-center">
                  <div className="text-5xl mb-3">🏆</div>
                  <div className="bg-yellow-100 border-2 border-yellow-300 rounded-xl px-4 py-3 shadow">
                    <p className="font-bold text-yellow-800">{getTeamName(champion)}</p>
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
      </div>

      {/* Edit match modal */}
      {editingMatch && (
        <Modal title="トーナメント試合結果" onClose={() => { setEditingMatch(null); setEditData({}); }}>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <p className="text-xs font-medium text-gray-500 mb-1">チーム1</p>
                <select
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                  value={editData.team1Id ?? ''}
                  onChange={(e) => setEditData((d) => ({ ...d, team1Id: e.target.value || null }))}
                >
                  <option value="">未定</option>
                  {teams.map((t) => (
                    <option key={t.id} value={t.id}>{t.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <p className="text-xs font-medium text-gray-500 mb-1">チーム2</p>
                <select
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                  value={editData.team2Id ?? ''}
                  onChange={(e) => setEditData((d) => ({ ...d, team2Id: e.target.value || null }))}
                >
                  <option value="">未定</option>
                  {teams.map((t) => (
                    <option key={t.id} value={t.id}>{t.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <p className="text-sm font-medium text-gray-600 mb-2">勝者</p>
              <div className="grid grid-cols-3 gap-2">
                <button
                  className={`py-2 rounded-lg text-sm font-medium ${editData.winnerId === editData.team1Id && editData.team1Id ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-blue-50'}`}
                  onClick={() => setEditData((d) => ({ ...d, winnerId: d.team1Id ?? null }))}
                  disabled={!editData.team1Id}
                >
                  {getTeamName(editData.team1Id ?? null)}
                </button>
                <button
                  className={`py-2 rounded-lg text-sm font-medium ${!editData.winnerId ? 'bg-gray-300 text-gray-600' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
                  onClick={() => setEditData((d) => ({ ...d, winnerId: null }))}
                >
                  未定
                </button>
                <button
                  className={`py-2 rounded-lg text-sm font-medium ${editData.winnerId === editData.team2Id && editData.team2Id ? 'bg-red-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-red-50'}`}
                  onClick={() => setEditData((d) => ({ ...d, winnerId: d.team2Id ?? null }))}
                  disabled={!editData.team2Id}
                >
                  {getTeamName(editData.team2Id ?? null)}
                </button>
              </div>
            </div>

            <div>
              <p className="text-sm font-medium text-gray-600 mb-2">残人数</p>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-blue-50 rounded-xl p-3 space-y-2">
                  <p className="text-center text-xs font-bold text-blue-700">{getTeamName(editData.team1Id ?? null)}</p>
                  {numInput(editData.team1InField ?? null, (v) => setEditData((d) => ({ ...d, team1InField: v })), '内野残')}
                  {numInput(editData.team1OutField ?? null, (v) => setEditData((d) => ({ ...d, team1OutField: v })), '外野残')}
                </div>
                <div className="bg-red-50 rounded-xl p-3 space-y-2">
                  <p className="text-center text-xs font-bold text-red-700">{getTeamName(editData.team2Id ?? null)}</p>
                  {numInput(editData.team2InField ?? null, (v) => setEditData((d) => ({ ...d, team2InField: v })), '内野残')}
                  {numInput(editData.team2OutField ?? null, (v) => setEditData((d) => ({ ...d, team2OutField: v })), '外野残')}
                </div>
              </div>
            </div>

            <button
              onClick={saveEdit}
              className="w-full py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700"
            >
              保存（次のラウンドへ自動反映）
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
