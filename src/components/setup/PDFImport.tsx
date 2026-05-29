'use client';
import { useRef, useState } from 'react';
import { useTournamentStore } from '@/store/tournamentStore';
import { v4 as uuidv4 } from 'uuid';

export default function PDFImport() {
  const fileRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const importData = useTournamentStore((s) => s.importData);
  const setIsSetup = useTournamentStore((s) => s.setIsSetup);

  const handleFile = async (file: File) => {
    setIsLoading(true);
    setStatus('PDFを読み込み中...');
    try {
      const pdfjsLib = await import('pdfjs-dist');
      pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

      let fullText = '';
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        fullText += content.items.map((item) => ('str' in item ? item.str : '')).join(' ') + '\n';
      }

      setStatus('テキスト抽出完了。データを解析中...');
      const parsed = parseTextToTournamentData(fullText);
      if (parsed) {
        importData(parsed);
        setIsSetup(true);
        setStatus(`読み込み完了: ${parsed.leagues?.length ?? 0}リーグ、${parsed.teams?.length ?? 0}チームを検出`);
      } else {
        setStatus('自動解析できませんでした。手動でデータを入力してください。');
      }
    } catch (e) {
      setStatus('PDF読み込みエラー。手動でデータを入力してください。');
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div
        className="border-2 border-dashed border-blue-300 rounded-xl p-8 text-center cursor-pointer hover:bg-blue-50 transition-colors"
        onClick={() => fileRef.current?.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          const file = e.dataTransfer.files[0];
          if (file?.type === 'application/pdf') handleFile(file);
        }}
      >
        <div className="text-4xl mb-2">📄</div>
        <p className="text-blue-600 font-medium">PDFファイルをドラッグ＆ドロップ</p>
        <p className="text-gray-400 text-sm mt-1">またはクリックして選択</p>
        <input
          ref={fileRef}
          type="file"
          accept=".pdf"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFile(file);
          }}
        />
      </div>
      {isLoading && (
        <div className="flex items-center gap-2 text-blue-600">
          <div className="animate-spin w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full" />
          <span>{status}</span>
        </div>
      )}
      {!isLoading && status && (
        <p className={`text-sm ${status.includes('エラー') || status.includes('できません') ? 'text-orange-500' : 'text-green-600'}`}>
          {status}
        </p>
      )}
    </div>
  );
}

function parseTextToTournamentData(text: string) {
  const lines = text.split(/\n/).map((l) => l.trim()).filter(Boolean);

  // Detect league/court patterns
  // Pattern: "Aリーグ", "第1コート", "1コート" etc.
  const leaguePattern = /([A-Za-z一-龯ぁ-ん]+)[リーグ組グループ]/;
  const teamPattern = /チーム名[:：]?\s*(.+)/;

  const courts: { id: string; name: string }[] = [];
  const leagues: { id: string; name: string; courtId: string; teamIds: string[] }[] = [];
  const teams: { id: string; name: string; leagueId: string }[] = [];
  const matches: {
    id: string; leagueId: string; courtId: string;
    round: number; order: number;
    team1Id: string; team2Id: string;
    status: 'scheduled' | 'completed';
  }[] = [];

  let currentLeagueId: string | null = null;
  let matchOrder = 1;

  const courtId = uuidv4();
  courts.push({ id: courtId, name: '第1コート' });

  for (const line of lines) {
    const leagueMatch = line.match(leaguePattern);
    if (leagueMatch) {
      const leagueId = uuidv4();
      leagues.push({ id: leagueId, name: leagueMatch[0], courtId, teamIds: [] });
      currentLeagueId = leagueId;
      continue;
    }

    // Try to detect team names: lines that look like team names (short, no special chars)
    if (currentLeagueId && line.length > 1 && line.length < 30 && !/[0-9０-９]{3,}/.test(line)) {
      const leagueIdx = leagues.findIndex((l) => l.id === currentLeagueId);
      if (leagueIdx >= 0 && leagues[leagueIdx].teamIds.length < 8) {
        // Heuristic: avoid headers
        if (!line.includes('勝') && !line.includes('負') && !line.includes('順位') && !line.includes('コート')) {
          const teamId = uuidv4();
          teams.push({ id: teamId, name: line, leagueId: currentLeagueId });
          leagues[leagueIdx].teamIds.push(teamId);
        }
      }
    }
  }

  // Generate round-robin matches
  for (const league of leagues) {
    const leagueTeams = teams.filter((t) => t.leagueId === league.id);
    for (let i = 0; i < leagueTeams.length; i++) {
      for (let j = i + 1; j < leagueTeams.length; j++) {
        matches.push({
          id: uuidv4(),
          leagueId: league.id,
          courtId: league.courtId,
          round: 1,
          order: matchOrder++,
          team1Id: leagueTeams[i].id,
          team2Id: leagueTeams[j].id,
          status: 'scheduled',
        });
      }
    }
  }

  if (teams.length === 0) return null;
  return { courts, leagues, teams, matches };
}
