'use client';
import { useState } from 'react';
import Modal from '@/components/ui/Modal';
import { useTournamentStore } from '@/store/tournamentStore';
import type { Match, MatchResult } from '@/types';

interface Props {
  match: Match;
  onClose: () => void;
}

export default function MatchResultModal({ match, onClose }: Props) {
  const { teams, updateMatchResult, clearMatchResult } = useTournamentStore();

  const team1 = teams.find((t) => t.id === match.team1Id);
  const team2 = teams.find((t) => t.id === match.team2Id);

  const [winner, setWinner] = useState<string | null>(match.result?.winnerId ?? null);
  const [t1In, setT1In] = useState(match.result?.team1InField ?? 0);
  const [t2In, setT2In] = useState(match.result?.team2InField ?? 0);
  const [t1Out, setT1Out] = useState(match.result?.team1OutField ?? 0);
  const [t2Out, setT2Out] = useState(match.result?.team2OutField ?? 0);

  const handleSave = () => {
    const result: MatchResult = {
      winnerId: winner,
      team1InField: t1In,
      team2InField: t2In,
      team1OutField: t1Out,
      team2OutField: t2Out,
    };
    updateMatchResult(match.id, result);
    onClose();
  };

  const handleClear = () => {
    clearMatchResult(match.id);
    onClose();
  };

  const numInput = (
    value: number,
    onChange: (v: number) => void,
    label: string
  ) => (
    <div className="flex flex-col items-center">
      <span className="text-xs text-gray-500 mb-1">{label}</span>
      <div className="flex items-center gap-1">
        <button
          className="w-7 h-7 rounded bg-gray-200 hover:bg-gray-300 font-bold"
          onClick={() => onChange(Math.max(0, value - 1))}
        >−</button>
        <input
          type="number"
          min={0}
          max={99}
          value={value}
          onChange={(e) => onChange(Math.max(0, Number(e.target.value)))}
          className="w-12 text-center border border-gray-300 rounded py-1 font-bold"
        />
        <button
          className="w-7 h-7 rounded bg-gray-200 hover:bg-gray-300 font-bold"
          onClick={() => onChange(value + 1)}
        >+</button>
      </div>
    </div>
  );

  return (
    <Modal title="試合結果入力" onClose={onClose}>
      <div className="space-y-6">
        {/* Team names */}
        <div className="grid grid-cols-3 items-center gap-2 text-center">
          <div className="bg-blue-50 rounded-lg py-3 px-2">
            <p className="font-bold text-blue-800 text-lg">{team1?.name ?? '?'}</p>
          </div>
          <div className="text-gray-400 font-bold text-xl">VS</div>
          <div className="bg-red-50 rounded-lg py-3 px-2">
            <p className="font-bold text-red-800 text-lg">{team2?.name ?? '?'}</p>
          </div>
        </div>

        {/* Winner selection */}
        <div>
          <p className="text-sm font-medium text-gray-600 mb-2 text-center">勝者</p>
          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={() => setWinner(match.team1Id)}
              className={`py-2 rounded-lg font-medium text-sm transition-colors ${winner === match.team1Id ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-blue-100'}`}
            >
              {team1?.name ?? '?'} 勝利
            </button>
            <button
              onClick={() => setWinner(null)}
              className={`py-2 rounded-lg font-medium text-sm transition-colors ${winner === null ? 'bg-yellow-400 text-white' : 'bg-gray-100 text-gray-700 hover:bg-yellow-100'}`}
            >
              引き分け
            </button>
            <button
              onClick={() => setWinner(match.team2Id)}
              className={`py-2 rounded-lg font-medium text-sm transition-colors ${winner === match.team2Id ? 'bg-red-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-red-100'}`}
            >
              {team2?.name ?? '?'} 勝利
            </button>
          </div>
        </div>

        {/* Player counts */}
        <div>
          <p className="text-sm font-medium text-gray-600 mb-3 text-center">残人数</p>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-blue-50 rounded-xl p-3 space-y-3">
              <p className="text-blue-700 font-bold text-center text-sm">{team1?.name}</p>
              {numInput(t1In, setT1In, '内野残人数')}
              {numInput(t1Out, setT1Out, '外野残人数')}
            </div>
            <div className="bg-red-50 rounded-xl p-3 space-y-3">
              <p className="text-red-700 font-bold text-center text-sm">{team2?.name}</p>
              {numInput(t2In, setT2In, '内野残人数')}
              {numInput(t2Out, setT2Out, '外野残人数')}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          {match.status === 'completed' && (
            <button
              onClick={handleClear}
              className="flex-1 py-2 bg-gray-200 text-gray-700 rounded-lg font-medium hover:bg-gray-300"
            >
              結果を消去
            </button>
          )}
          <button
            onClick={handleSave}
            className="flex-1 py-2 bg-indigo-600 text-white rounded-lg font-bold hover:bg-indigo-700"
          >
            保存
          </button>
        </div>
      </div>
    </Modal>
  );
}
