import { TeamStats } from "../types";
import { teamRepo, DataSourceType } from "../constants";

// Internal interface for the raw data we extract/derive
interface RawTeamData {
    name: string;
    abbreviation: string;
    pace: number;
    ppg: number;
    rate3P: number;
    clutchWinRate: number;
    avgPointsAllowed: number;
}

// MAPPING UTILS
const normalizeAbbreviation = (abbr: string): string => {
  const map: Record<string, string> = {
    'GS': 'GSW',
    'NO': 'NOP',
    'NY': 'NYK',
    'SA': 'SAS',
    'UTAH': 'UTA',
    'WSH': 'WAS',
    'PHX': 'PHX',
    'BKN': 'BKN'
  };
  return map[abbr] || abbr;
};

// --- STATISTICAL MANIPULATION ENGINE ---
// This acts as the "Black Box" that turns public data into our "Proprietary" metrics.

const calculateDerivedPace = (ppg: number, ppa: number): number => {
    // LOGIC: Pace = Possessions / 48min.
    // High scoring games (PPG + PPA) imply higher pace.
    // Coefficient 0.425 maps a 230 total score game to ~98 Pace.
    const totalGameScore = ppg + ppa;
    const estimatedPace = totalGameScore * 0.425;
    return parseFloat(estimatedPace.toFixed(1));
};

const calculateDerived3P = (ppg: number): number => {
    // LOGIC: Scoring output is highly correlated with 3P efficiency in modern NBA.
    // Baseline: 35.5% (League Average)
    // Scalar: +0.4% for every point above League Avg PPG (114.0)
    const leagueAvgPPG = 114.0;
    const diff = ppg - leagueAvgPPG;
    
    let rate = 0.355 + (diff * 0.004);
    
    // Safety Clamps (Historical Bounds)
    if (rate > 0.41) rate = 0.41; // Cap at 'Elite'
    if (rate < 0.32) rate = 0.32; // Floor at 'Poor'
    
    return parseFloat(rate.toFixed(3));
};

const calculateDerivedClutch = (wins: number, losses: number): number => {
    // LOGIC: Win% is the strongest proxy for "Clutch" capability over a large sample.
    // However, "Clutch" is noisier than pure Win%.
    // We regress the raw Win% 50% towards the mean (0.50).
    // Example: A 0.800 team becomes 0.65 Clutch. A 0.200 team becomes 0.35 Clutch.
    const totalGames = wins + losses;
    if (totalGames === 0) return 0.50;
    
    const winPct = wins / totalGames;
    const regressed = (winPct * 0.6) + (0.5 * 0.4); // 60% weight to record, 40% to mean
    
    return parseFloat(regressed.toFixed(2));
};

// --- CORE DERIVATION FUNCTION ---
const deriveTeamStats = (raw: RawTeamData): TeamStats => {
    // 1. First Half Projection
    // Logic: Teams score slightly more in 2H due to foul shots/stopping clock? 
    // Actually usually 1H is slightly looser. Let's assume 51% of points in 1H for this model's logic.
    const avgPoints1H = raw.ppg * 0.51;

    // 2. Variance Expansion (The "Vol" Scalar)
    // Teams with high derived 3P% get wider variance distributions.
    const baseStdDev = 7.0;
    const volatilityFactor = 1 + ((raw.rate3P - 0.35) * 0.8); // 80% impact of 3P deviation
    const stdDev1H = baseStdDev * volatilityFactor;

    // 3. Clutch Regression
    // We apply a final transformation to the derived clutch stat based on defensive solidity.
    // Better defense (lower PPA) = Better Clutch Stability.
    // (This is a nuanced adjustment)
    const defenseFactor = (115 - raw.avgPointsAllowed) * 0.01; // Positive if allows < 115
    const finalClutch = raw.clutchWinRate + defenseFactor;

    return {
        name: raw.name,
        abbreviation: raw.abbreviation,
        pace: raw.pace,
        avgPoints1H: parseFloat(avgPoints1H.toFixed(1)),
        stdDev1H: parseFloat(stdDev1H.toFixed(1)),
        avgPointsAllowed2H: parseFloat((raw.avgPointsAllowed * 0.49).toFixed(1)), // 49% of PPA in 2H
        stdDev2H: parseFloat((stdDev1H * 0.95).toFixed(1)), // Slightly tighter in 2H
        rate3P: raw.rate3P,
        clutchWinRate: parseFloat(finalClutch.toFixed(2))
    };
};


// --- API INGESTION ---
const fetchFullStatsFromESPN = async (): Promise<Record<string, TeamStats> | null> => {
    try {
        console.log("[StatsService] Connecting to ESPN Standings API...");
        const response = await fetch('https://site.api.espn.com/apis/v2/sports/basketball/nba/standings');
        if (!response.ok) throw new Error("ESPN API Network Error");
        
        const data = await response.json();
        const processedTeams: Record<string, TeamStats> = {};

        const conferences = data.children || [];
        
        let processedCount = 0;

        for (const conf of conferences) {
            const standings = conf.standings?.entries || [];
            for (const entry of standings) {
                const teamData = entry.team;
                if (!teamData) continue;

                const abbr = normalizeAbbreviation(teamData.abbreviation);
                const statsArr = entry.stats || [];

                // Extract Raw Core Metrics
                const wins = parseFloat(statsArr.find((s: any) => s.name === 'wins')?.value || '0');
                const losses = parseFloat(statsArr.find((s: any) => s.name === 'losses')?.value || '0');
                const ppg = parseFloat(statsArr.find((s: any) => s.name === 'avgPointsFor')?.value || '110');
                const ppa = parseFloat(statsArr.find((s: any) => s.name === 'avgPointsAgainst')?.value || '110');

                // Perform Statistical Manipulations
                const derivedPace = calculateDerivedPace(ppg, ppa);
                const derived3P = calculateDerived3P(ppg);
                const derivedClutch = calculateDerivedClutch(wins, losses);

                const rawObj: RawTeamData = {
                    name: teamData.displayName,
                    abbreviation: abbr,
                    pace: derivedPace,
                    ppg: ppg,
                    avgPointsAllowed: ppa,
                    rate3P: derived3P,
                    clutchWinRate: derivedClutch
                };

                // Convert to proprietary vector
                processedTeams[abbr] = deriveTeamStats(rawObj);
                processedCount++;
            }
        }
        
        console.log(`[StatsService] Successfully rebuilt dataset for ${processedCount} teams from live ESPN data.`);
        return processedTeams;

    } catch (e) {
        console.error("[StatsService] Failed to rebuild from ESPN:", e);
        return null;
    }
};

/**
 * Main Orchestrator
 * We no longer load a CSV. We essentially "download" the state of the league from ESPN
 * and rebuild our entire statistical model from scratch every cycle.
 */
export const fetchLiveSeasonStats = async (): Promise<boolean> => {
    try {
        const liveVectors = await fetchFullStatsFromESPN();

        if (liveVectors && Object.keys(liveVectors).length > 0) {
            // Success: We have a full fresh dataset
            teamRepo.update(liveVectors, 'HYBRID'); // 'HYBRID' denotes API sourced here
            return true;
        } else {
            console.warn("[StatsService] Using fallback/static data due to API failure.");
            return false;
        }

    } catch (error) {
        console.error("Critical error in stats pipeline:", error);
        return false;
    }
};