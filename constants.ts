import { TeamStats } from './types';

// Default stats for teams not explicitly tuned yet
const DEFAULT_STATS = {
  pace: 99.0,
  avgPoints1H: 56.5,
  stdDev1H: 7.5,
  avgPointsAllowed2H: 55.0,
  stdDev2H: 7.0,
  rate3P: 0.36,
  clutchWinRate: 0.50
};

// Initial Hardcoded Data (Fallback)
const INITIAL_TEAMS: Record<string, TeamStats> = {
  ATL: { ...DEFAULT_STATS, name: "Atlanta Hawks", abbreviation: "ATL", pace: 101.5, avgPoints1H: 61.2, stdDev1H: 9.2, rate3P: 0.38, clutchWinRate: 0.42 },
  BOS: { ...DEFAULT_STATS, name: "Boston Celtics", abbreviation: "BOS", pace: 98.0, avgPoints1H: 62.0, stdDev1H: 6.5, rate3P: 0.48, clutchWinRate: 0.82 },
  BKN: { ...DEFAULT_STATS, name: "Brooklyn Nets", abbreviation: "BKN", pace: 97.5, avgPoints1H: 54.5, stdDev1H: 8.0, rate3P: 0.36, clutchWinRate: 0.35 },
  CHA: { ...DEFAULT_STATS, name: "Charlotte Hornets", abbreviation: "CHA", pace: 99.0, avgPoints1H: 53.0, stdDev1H: 9.0, rate3P: 0.34, clutchWinRate: 0.30 },
  CHI: { ...DEFAULT_STATS, name: "Chicago Bulls", abbreviation: "CHI", pace: 96.5, avgPoints1H: 55.0, stdDev1H: 7.2, rate3P: 0.36, clutchWinRate: 0.55 },
  CLE: { ...DEFAULT_STATS, name: "Cleveland Cavaliers", abbreviation: "CLE", pace: 97.0, avgPoints1H: 58.0, stdDev1H: 6.0, rate3P: 0.37, clutchWinRate: 0.65 },
  DAL: { ...DEFAULT_STATS, name: "Dallas Mavericks", abbreviation: "DAL", pace: 99.5, avgPoints1H: 60.5, stdDev1H: 8.5, rate3P: 0.40, clutchWinRate: 0.70 },
  DEN: { ...DEFAULT_STATS, name: "Denver Nuggets", abbreviation: "DEN", pace: 97.0, avgPoints1H: 59.0, stdDev1H: 6.8, rate3P: 0.37, clutchWinRate: 0.75 },
  DET: { ...DEFAULT_STATS, name: "Detroit Pistons", abbreviation: "DET", pace: 100.0, avgPoints1H: 52.0, stdDev1H: 8.5, rate3P: 0.33, clutchWinRate: 0.25 },
  GSW: { ...DEFAULT_STATS, name: "Golden State Warriors", abbreviation: "GSW", pace: 100.5, avgPoints1H: 61.5, stdDev1H: 9.8, rate3P: 0.41, clutchWinRate: 0.60 },
  HOU: { ...DEFAULT_STATS, name: "Houston Rockets", abbreviation: "HOU", pace: 99.0, avgPoints1H: 56.0, stdDev1H: 7.8, rate3P: 0.35, clutchWinRate: 0.45 },
  IND: { ...DEFAULT_STATS, name: "Indiana Pacers", abbreviation: "IND", pace: 103.0, avgPoints1H: 63.5, stdDev1H: 8.8, rate3P: 0.45, clutchWinRate: 0.35 },
  LAC: { ...DEFAULT_STATS, name: "LA Clippers", abbreviation: "LAC", pace: 97.5, avgPoints1H: 58.5, stdDev1H: 6.5, rate3P: 0.39, clutchWinRate: 0.65 },
  LAL: { ...DEFAULT_STATS, name: "LA Lakers", abbreviation: "LAL", pace: 100.0, avgPoints1H: 59.5, stdDev1H: 7.5, rate3P: 0.36, clutchWinRate: 0.55 },
  MEM: { ...DEFAULT_STATS, name: "Memphis Grizzlies", abbreviation: "MEM", pace: 99.0, avgPoints1H: 55.5, stdDev1H: 7.2, rate3P: 0.35, clutchWinRate: 0.50 },
  MIA: { ...DEFAULT_STATS, name: "Miami Heat", abbreviation: "MIA", pace: 96.0, avgPoints1H: 54.0, stdDev1H: 5.5, rate3P: 0.37, clutchWinRate: 0.60 },
  MIL: { ...DEFAULT_STATS, name: "Milwaukee Bucks", abbreviation: "MIL", pace: 101.0, avgPoints1H: 62.0, stdDev1H: 7.0, rate3P: 0.38, clutchWinRate: 0.65 },
  MIN: { ...DEFAULT_STATS, name: "Minnesota Timberwolves", abbreviation: "MIN", pace: 98.0, avgPoints1H: 57.5, stdDev1H: 6.8, rate3P: 0.39, clutchWinRate: 0.60 },
  NOP: { ...DEFAULT_STATS, name: "New Orleans Pelicans", abbreviation: "NOP", pace: 99.5, avgPoints1H: 58.0, stdDev1H: 8.0, rate3P: 0.37, clutchWinRate: 0.45 },
  NYK: { ...DEFAULT_STATS, name: "New York Knicks", abbreviation: "NYK", pace: 95.5, avgPoints1H: 55.5, stdDev1H: 5.8, rate3P: 0.36, clutchWinRate: 0.70 },
  OKC: { ...DEFAULT_STATS, name: "Oklahoma City Thunder", abbreviation: "OKC", pace: 100.5, avgPoints1H: 61.0, stdDev1H: 7.5, rate3P: 0.40, clutchWinRate: 0.65 },
  ORL: { ...DEFAULT_STATS, name: "Orlando Magic", abbreviation: "ORL", pace: 97.0, avgPoints1H: 54.5, stdDev1H: 6.5, rate3P: 0.34, clutchWinRate: 0.50 },
  PHI: { ...DEFAULT_STATS, name: "Philadelphia 76ers", abbreviation: "PHI", pace: 98.5, avgPoints1H: 59.0, stdDev1H: 7.0, rate3P: 0.37, clutchWinRate: 0.60 },
  PHX: { ...DEFAULT_STATS, name: "Phoenix Suns", abbreviation: "PHX", pace: 98.0, avgPoints1H: 58.5, stdDev1H: 7.0, rate3P: 0.38, clutchWinRate: 0.65 },
  POR: { ...DEFAULT_STATS, name: "Portland Trail Blazers", abbreviation: "POR", pace: 98.5, avgPoints1H: 53.5, stdDev1H: 8.5, rate3P: 0.35, clutchWinRate: 0.30 },
  SAC: { ...DEFAULT_STATS, name: "Sacramento Kings", abbreviation: "SAC", pace: 101.0, avgPoints1H: 60.0, stdDev1H: 8.2, rate3P: 0.38, clutchWinRate: 0.40 },
  SAS: { ...DEFAULT_STATS, name: "San Antonio Spurs", abbreviation: "SAS", pace: 101.5, avgPoints1H: 55.0, stdDev1H: 8.5, rate3P: 0.35, clutchWinRate: 0.35 },
  TOR: { ...DEFAULT_STATS, name: "Toronto Raptors", abbreviation: "TOR", pace: 99.0, avgPoints1H: 56.5, stdDev1H: 7.5, rate3P: 0.36, clutchWinRate: 0.45 },
  UTA: { ...DEFAULT_STATS, name: "Utah Jazz", abbreviation: "UTA", pace: 99.5, avgPoints1H: 57.0, stdDev1H: 8.0, rate3P: 0.36, clutchWinRate: 0.35 },
  WAS: { ...DEFAULT_STATS, name: "Washington Wizards", abbreviation: "WAS", pace: 102.5, avgPoints1H: 56.0, stdDev1H: 9.5, rate3P: 0.35, clutchWinRate: 0.25 },
};

export type DataSourceType = 'STATIC' | 'CSV' | 'HYBRID';

class TeamRepository {
  private teams: Record<string, TeamStats>;
  private lastUpdated: Date | null = null;
  private isLive: boolean = false;
  private dataSource: DataSourceType = 'STATIC';

  constructor() {
    this.teams = { ...INITIAL_TEAMS };
  }

  get(abbr: string): TeamStats | undefined {
    return this.teams[abbr];
  }

  getAll(): TeamStats[] {
    return Object.values(this.teams);
  }

  update(newTeams: Record<string, TeamStats>, source: DataSourceType) {
    this.teams = { ...this.teams, ...newTeams };
    this.lastUpdated = new Date();
    this.isLive = true;
    this.dataSource = source;
  }

  getStatus() {
    return {
      isLive: this.isLive,
      lastUpdated: this.lastUpdated,
      count: Object.keys(this.teams).length,
      dataSource: this.dataSource
    };
  }
}

export const teamRepo = new TeamRepository();