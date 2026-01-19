import { Matchup, TeamStats } from '../types';
import { teamRepo } from '../constants';

const BASE_URL = 'https://site.api.espn.com/apis/site/v2/sports/basketball/nba/scoreboard';

interface ESPNCompetitor {
  id: string;
  homeAway: 'home' | 'away';
  team: {
    displayName: string;
    abbreviation: string;
    shortDisplayName: string;
  };
}

interface ESPNEvent {
  id: string;
  date: string;
  shortName: string;
  status: {
    type: {
      state: 'pre' | 'in' | 'post';
    };
  };
  competitions: {
    competitors: ESPNCompetitor[];
  }[];
}

// MAPPING LAYER: Raw API -> Proprietary Vector
const normalizeAbbreviation = (abbr: string): string => {
  const map: Record<string, string> = {
    'GS': 'GSW',
    'NO': 'NOP',
    'NY': 'NYK',
    'SA': 'SAS',
    'UTAH': 'UTA',
    'WSH': 'WAS',
  };
  return map[abbr] || abbr;
};

const findTeamInDb = (rawAbbr: string): TeamStats => {
  const abbr = normalizeAbbreviation(rawAbbr);

  // 1. Repository Lookup (Dynamic)
  const stats = teamRepo.get(abbr);
  if (stats) return stats;

  // 2. Fuzzy Match (Safety Net)
  const allStats = teamRepo.getAll();
  const fuzzyMatch = allStats.find(t => t.abbreviation === abbr || t.name.includes(abbr));
  if (fuzzyMatch) return fuzzyMatch;

  console.warn(`[Data Service] Missing proprietary stats for: ${rawAbbr} -> Normalized: ${abbr}. Using League Average Baseline.`);

  // 3. Fallback: League Average Vector
  return {
    name: rawAbbr,
    abbreviation: abbr,
    pace: 99.0, // League Median
    avgPoints1H: 57.5,
    stdDev1H: 7.5,
    avgPointsAllowed2H: 57.0,
    stdDev2H: 7.5,
    rate3P: 0.36,
    clutchWinRate: 0.5
  };
};

const formatDate = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}${month}${day}`;
};

export const fetchLiveSchedule = async (): Promise<Matchup[]> => {
  try {
    const startDate = new Date();
    const endDate = new Date();
    endDate.setDate(startDate.getDate() + 7);

    const datesParam = `${formatDate(startDate)}-${formatDate(endDate)}`;
    const url = `${BASE_URL}?dates=${datesParam}&limit=200`;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000); // 8s timeout

    const response = await fetch(url, { signal: controller.signal });
    clearTimeout(timeoutId);
    
    if (!response.ok) {
        throw new Error(`ESPN API returned ${response.status}`);
    }

    const data = await response.json();
    const events: ESPNEvent[] = data.events || [];

    const matchups: Matchup[] = events.map(event => {
      const competition = event.competitions[0];
      const homeComp = competition.competitors.find(c => c.homeAway === 'home');
      const awayComp = competition.competitors.find(c => c.homeAway === 'away');

      if (!homeComp || !awayComp) return null;

      const homeStats = findTeamInDb(homeComp.team.abbreviation);
      const awayStats = findTeamInDb(awayComp.team.abbreviation);

      const gameDate = new Date(event.date);
      const statusMap: Record<string, 'SCHEDULED' | 'LIVE' | 'FINISHED'> = {
        'pre': 'SCHEDULED',
        'in': 'LIVE',
        'post': 'FINISHED'
      };

      return {
        id: event.id,
        homeTeam: homeStats,
        awayTeam: awayStats,
        dateObj: gameDate,
        startTime: gameDate.toLocaleString('en-US', { 
          hour: 'numeric', 
          minute: 'numeric', 
          timeZoneName: 'short',
          month: 'short',
          day: 'numeric'
        }),
        status: statusMap[event.status.type.state] || 'SCHEDULED'
      };
    }).filter((m): m is Matchup => m !== null);

    return matchups.sort((a, b) => a.dateObj.getTime() - b.dateObj.getTime());

  } catch (error) {
    console.error("Failed to fetch ESPN schedule:", error);
    return [];
  }
};