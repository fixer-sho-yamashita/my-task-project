export interface Team {
  id: string;
  name: string;
  leagueId: string;
}

export interface League {
  id: string;
  name: string;
  courtId: string;
  teamIds: string[];
}

export interface Court {
  id: string;
  name: string;
}

export interface MatchResult {
  winnerId: string | null; // null = draw
  team1InField: number;
  team2InField: number;
  team1OutField: number;
  team2OutField: number;
}

export interface Match {
  id: string;
  leagueId: string;
  courtId: string;
  round: number;
  order: number;
  team1Id: string;
  team2Id: string;
  status: 'scheduled' | 'completed';
  result?: MatchResult;
}

export interface TournamentMatch {
  id: string;
  round: number;
  position: number;
  team1Id: string | null;
  team2Id: string | null;
  winnerId: string | null;
  team1InField: number | null;
  team2InField: number | null;
  team1OutField: number | null;
  team2OutField: number | null;
  isManuallySet?: boolean;
}

export interface TournamentBracket {
  rounds: TournamentRound[];
}

export interface TournamentRound {
  name: string;
  matches: TournamentMatch[];
}

export interface TeamStanding {
  teamId: string;
  teamName: string;
  played: number;
  wins: number;
  losses: number;
  draws: number;
  points: number;
  totalInField: number;
  totalOutField: number;
  rank: number;
}

export interface AppState {
  tournamentName: string;
  teams: Team[];
  leagues: League[];
  courts: Court[];
  matches: Match[];
  bracket: TournamentBracket;
  isSetup: boolean;
}
