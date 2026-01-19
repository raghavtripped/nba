export interface TeamStats {
  id?: string; // Added for mapping
  name: string;
  abbreviation: string; // Added for API mapping
  pace: number;
  avgPoints1H: number;
  stdDev1H: number;
  avgPointsAllowed2H: number;
  stdDev2H: number;
  rate3P: number; // 0.0 to 1.0
  clutchWinRate: number; // 0.0 to 1.0
}

export interface Matchup {
  id: string;
  homeTeam: TeamStats;
  awayTeam: TeamStats;
  startTime: string;
  dateObj: Date; // For sorting/archiving
  status: 'SCHEDULED' | 'LIVE' | 'FINISHED';
}

export interface SimulationResult {
  promoWins: number; // Lead 12+ HT & Lose FT
  normalWins: number; // Win FT (regardless of HT)
  losses: number; // Lose FT & (Lead < 12 HT)
  totalIterations: number;
  probCollapse: number; // The "Edge"
  probWin: number;
}

export interface ArbCalculation {
  stakeA: number;
  stakeB: number;
  qualifyingLoss: number;
  middleProfit: number;
  isViable: boolean;
  probCollapse: number;
  ev: number;
}

export interface OddsData {
  bookieA: number; // Stake
  exchangeB: number; // Hedge
}

export type BetOutcome = 'DOUBLE_WIN' | 'PROMO_ONLY' | 'HEDGE_ONLY' | 'FULL_LOSS' | 'PENDING';

export interface BetRecord {
  id: string;
  date: string;
  matchup: string;
  promoSide: string; // Team Name
  oddsStake: number;
  oddsHedge: number;
  probCollapse: number;
  qualifyingLoss: number;
  bookie: string;
  closingOdds?: number;
  outcome: BetOutcome;
  ev: number;
}
