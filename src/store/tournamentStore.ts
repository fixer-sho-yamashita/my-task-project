import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { v4 as uuidv4 } from 'uuid';
import type {
  AppState,
  Team,
  League,
  Court,
  Match,
  MatchResult,
  TournamentBracket,
  TournamentMatch,
  TeamStanding,
} from '@/types';

interface TournamentStore extends AppState {
  setTournamentName: (name: string) => void;
  addCourt: (name: string) => void;
  removeCourt: (id: string) => void;
  addLeague: (name: string, courtId: string) => void;
  removeLeague: (id: string) => void;
  addTeam: (name: string, leagueId: string) => void;
  removeTeam: (id: string) => void;
  updateTeamName: (id: string, name: string) => void;
  addMatch: (match: Omit<Match, 'id' | 'status'>) => void;
  removeMatch: (id: string) => void;
  updateMatchResult: (matchId: string, result: MatchResult) => void;
  clearMatchResult: (matchId: string) => void;
  generateMatches: (leagueId: string) => void;
  setBracket: (bracket: TournamentBracket) => void;
  updateBracketMatch: (matchId: string, data: Partial<TournamentMatch>) => void;
  generateBracketFromLeagues: () => void;
  setIsSetup: (v: boolean) => void;
  resetAll: () => void;
  importData: (data: Partial<AppState>) => void;
  getTeamStandings: (leagueId: string) => TeamStanding[];
}

const initialState: AppState = {
  tournamentName: '大会名',
  teams: [],
  leagues: [],
  courts: [],
  matches: [],
  bracket: { rounds: [] },
  isSetup: false,
};

export const useTournamentStore = create<TournamentStore>()(
  persist(
    (set, get) => ({
      ...initialState,

      setTournamentName: (name) => set({ tournamentName: name }),

      addCourt: (name) =>
        set((s) => ({ courts: [...s.courts, { id: uuidv4(), name }] })),

      removeCourt: (id) =>
        set((s) => ({
          courts: s.courts.filter((c) => c.id !== id),
          leagues: s.leagues.filter((l) => l.courtId !== id),
        })),

      addLeague: (name, courtId) => {
        const id = uuidv4();
        set((s) => ({
          leagues: [...s.leagues, { id, name, courtId, teamIds: [] }],
        }));
      },

      removeLeague: (id) =>
        set((s) => ({
          leagues: s.leagues.filter((l) => l.id !== id),
          teams: s.teams.filter((t) => t.leagueId !== id),
          matches: s.matches.filter((m) => m.leagueId !== id),
        })),

      addTeam: (name, leagueId) => {
        const id = uuidv4();
        set((s) => ({
          teams: [...s.teams, { id, name, leagueId }],
          leagues: s.leagues.map((l) =>
            l.id === leagueId ? { ...l, teamIds: [...l.teamIds, id] } : l
          ),
        }));
      },

      removeTeam: (id) =>
        set((s) => ({
          teams: s.teams.filter((t) => t.id !== id),
          leagues: s.leagues.map((l) => ({
            ...l,
            teamIds: l.teamIds.filter((tid) => tid !== id),
          })),
          matches: s.matches.filter(
            (m) => m.team1Id !== id && m.team2Id !== id
          ),
        })),

      updateTeamName: (id, name) =>
        set((s) => ({
          teams: s.teams.map((t) => (t.id === id ? { ...t, name } : t)),
        })),

      addMatch: (match) =>
        set((s) => ({
          matches: [...s.matches, { ...match, id: uuidv4(), status: 'scheduled' }],
        })),

      removeMatch: (id) =>
        set((s) => ({ matches: s.matches.filter((m) => m.id !== id) })),

      updateMatchResult: (matchId, result) =>
        set((s) => ({
          matches: s.matches.map((m) =>
            m.id === matchId ? { ...m, status: 'completed', result } : m
          ),
        })),

      clearMatchResult: (matchId) =>
        set((s) => ({
          matches: s.matches.map((m) =>
            m.id === matchId ? { ...m, status: 'scheduled', result: undefined } : m
          ),
        })),

      generateMatches: (leagueId) => {
        const { leagues, teams, courts } = get();
        const league = leagues.find((l) => l.id === leagueId);
        if (!league) return;
        const leagueTeams = teams.filter((t) => t.leagueId === leagueId);
        const newMatches: Match[] = [];
        let order = 1;
        for (let i = 0; i < leagueTeams.length; i++) {
          for (let j = i + 1; j < leagueTeams.length; j++) {
            newMatches.push({
              id: uuidv4(),
              leagueId,
              courtId: league.courtId,
              round: 1,
              order: order++,
              team1Id: leagueTeams[i].id,
              team2Id: leagueTeams[j].id,
              status: 'scheduled',
            });
          }
        }
        set((s) => ({
          matches: [
            ...s.matches.filter((m) => m.leagueId !== leagueId),
            ...newMatches,
          ],
        }));
      },

      setBracket: (bracket) => set({ bracket }),

      updateBracketMatch: (matchId, data) =>
        set((s) => ({
          bracket: {
            ...s.bracket,
            rounds: s.bracket.rounds.map((r) => ({
              ...r,
              matches: r.matches.map((m) =>
                m.id === matchId ? { ...m, ...data, isManuallySet: true } : m
              ),
            })),
          },
        })),

      generateBracketFromLeagues: () => {
        const { leagues, getTeamStandings } = get();
        if (leagues.length === 0) return;

        // Collect top teams from each league (1st and 2nd place)
        const advancingTeams: (string | null)[] = [];
        for (const league of leagues) {
          const standings = getTeamStandings(league.id);
          if (standings.length > 0) advancingTeams.push(standings[0].teamId);
          if (standings.length > 1) advancingTeams.push(standings[1].teamId);
        }

        // Build bracket based on number of teams
        const teamCount = advancingTeams.length;
        const roundCount = Math.ceil(Math.log2(Math.max(teamCount, 2)));
        const bracketSize = Math.pow(2, roundCount);

        // Pad with nulls
        const seeded: (string | null)[] = [...advancingTeams];
        while (seeded.length < bracketSize) seeded.push(null);

        const rounds = [];
        // First round
        const firstRoundMatches: TournamentMatch[] = [];
        for (let i = 0; i < bracketSize / 2; i++) {
          firstRoundMatches.push({
            id: uuidv4(),
            round: 0,
            position: i,
            team1Id: seeded[i * 2],
            team2Id: seeded[i * 2 + 1],
            winnerId: null,
            team1InField: null,
            team2InField: null,
            team1OutField: null,
            team2OutField: null,
          });
        }
        const roundNames = ['1回戦', '準々決勝', '準決勝', '決勝'];
        rounds.push({ name: roundCount > 1 ? roundNames[0] || `第1回戦` : '決勝', matches: firstRoundMatches });

        // Subsequent rounds (empty placeholders)
        for (let r = 1; r < roundCount; r++) {
          const matchCount = bracketSize / Math.pow(2, r + 1);
          const roundMatches: TournamentMatch[] = [];
          for (let i = 0; i < matchCount; i++) {
            roundMatches.push({
              id: uuidv4(),
              round: r,
              position: i,
              team1Id: null,
              team2Id: null,
              winnerId: null,
              team1InField: null,
              team2InField: null,
              team1OutField: null,
              team2OutField: null,
            });
          }
          const roundName = r === roundCount - 1 ? '決勝' : r === roundCount - 2 ? '準決勝' : r === roundCount - 3 ? '準々決勝' : `第${r + 1}回戦`;
          rounds.push({ name: roundName, matches: roundMatches });
        }

        set({ bracket: { rounds } });
      },

      setIsSetup: (v) => set({ isSetup: v }),

      resetAll: () => set({ ...initialState }),

      importData: (data) => set((s) => ({ ...s, ...data })),

      getTeamStandings: (leagueId) => {
        const { teams, matches } = get();
        const leagueTeams = teams.filter((t) => t.leagueId === leagueId);
        const leagueMatches = matches.filter(
          (m) => m.leagueId === leagueId && m.status === 'completed' && m.result
        );

        const standings: TeamStanding[] = leagueTeams.map((team) => {
          const teamMatches = leagueMatches.filter(
            (m) => m.team1Id === team.id || m.team2Id === team.id
          );
          let wins = 0, losses = 0, draws = 0, totalInField = 0, totalOutField = 0;

          for (const m of teamMatches) {
            if (!m.result) continue;
            const isTeam1 = m.team1Id === team.id;
            if (m.result.winnerId === null) {
              draws++;
            } else if (m.result.winnerId === team.id) {
              wins++;
            } else {
              losses++;
            }
            totalInField += isTeam1 ? m.result.team1InField : m.result.team2InField;
            totalOutField += isTeam1 ? m.result.team1OutField : m.result.team2OutField;
          }

          return {
            teamId: team.id,
            teamName: team.name,
            played: teamMatches.length,
            wins,
            losses,
            draws,
            points: wins * 2 + draws,
            totalInField,
            totalOutField,
            rank: 0,
          };
        });

        // Sort: points desc → totalInField desc → totalOutField desc
        standings.sort((a, b) => {
          if (b.points !== a.points) return b.points - a.points;
          if (b.totalInField !== a.totalInField) return b.totalInField - a.totalInField;
          return b.totalOutField - a.totalOutField;
        });

        // Assign ranks
        standings.forEach((s, i) => { s.rank = i + 1; });
        return standings;
      },
    }),
    { name: 'dodgeball-tournament' }
  )
);
