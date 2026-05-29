'use client';
import { useState } from 'react';
import { useTournamentStore } from '@/store/tournamentStore';
import SetupWizard from '@/components/setup/SetupWizard';
import MatchSchedule from '@/components/schedule/MatchSchedule';
import LeagueStandings from '@/components/standings/LeagueStandings';
import TournamentBracket from '@/components/tournament/TournamentBracket';

type Tab = 'schedule' | 'standings' | 'tournament';

const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: 'schedule', label: '試合表', icon: '📋' },
  { id: 'standings', label: '星取表', icon: '📊' },
  { id: 'tournament', label: 'トーナメント', icon: '🏆' },
];

export default function Home() {
  const { isSetup, setIsSetup, tournamentName, resetAll } = useTournamentStore();
  const [activeTab, setActiveTab] = useState<Tab>('schedule');
  const [showReset, setShowReset] = useState(false);

  if (!isSetup) {
    return <SetupWizard />;
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 shadow-sm no-print">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <h1 className="text-lg font-bold text-indigo-800">🏐 {tournamentName}</h1>
          <div className="flex gap-2">
            <button
              onClick={() => window.print()}
              className="px-3 py-1.5 text-sm bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200"
            >
              印刷
            </button>
            <button
              onClick={() => setIsSetup(false)}
              className="px-3 py-1.5 text-sm bg-indigo-50 text-indigo-600 rounded-lg hover:bg-indigo-100"
            >
              設定
            </button>
            <button
              onClick={() => setShowReset(true)}
              className="px-3 py-1.5 text-sm bg-red-50 text-red-500 rounded-lg hover:bg-red-100"
            >
              リセット
            </button>
          </div>
        </div>
      </header>

      {/* Tab navigation */}
      <nav className="bg-white border-b border-gray-200 no-print">
        <div className="max-w-5xl mx-auto px-4">
          <div className="flex">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1.5 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === tab.id
                    ? 'border-indigo-600 text-indigo-700'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <span>{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Content */}
      <main className="flex-1 max-w-5xl mx-auto w-full px-4 py-6">
        {activeTab === 'schedule' && <MatchSchedule />}
        {activeTab === 'standings' && <LeagueStandings />}
        {activeTab === 'tournament' && <TournamentBracket />}
      </main>

      {/* Reset confirmation */}
      {showReset && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-2xl shadow-2xl p-6 max-w-sm w-full mx-4">
            <h3 className="text-lg font-bold text-gray-800 mb-2">データをリセットしますか？</h3>
            <p className="text-sm text-gray-500 mb-6">すべての試合データ・設定が削除されます。この操作は元に戻せません。</p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowReset(false)}
                className="flex-1 py-2 bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200"
              >
                キャンセル
              </button>
              <button
                onClick={() => { resetAll(); setShowReset(false); }}
                className="flex-1 py-2 bg-red-500 text-white rounded-lg font-bold hover:bg-red-600"
              >
                リセット
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
