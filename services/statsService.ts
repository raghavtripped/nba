import { GoogleGenAI } from "@google/genai";
import { TeamStats } from "../types";
import { teamRepo, DataSourceType } from "../constants";
import { RAW_SEASON_DATA } from "./season_data";

interface RawTeamData {
    name: string;
    abbreviation: string;
    pace: number;
    ppg: number;
    rate3P: number;
    clutchWinRate: number;
}

// The "Manipulations" Layer
// Deriving proprietary metrics from raw reliable stats
const deriveMetrics = (raw: RawTeamData): TeamStats => {
    // 1. Calculate 1H Averages
    const avgPoints1H = raw.ppg * 0.51;

    // 2. Manipulate Variance (StdDev) based on 3P Rate
    const baseStdDev = 7.0;
    const volatilityFactor = 1 + ((raw.rate3P - 0.35) * 0.5); 
    const stdDev1H = baseStdDev * volatilityFactor;

    return {
        name: raw.name,
        abbreviation: raw.abbreviation,
        pace: parseFloat(raw.pace.toFixed(1)),
        avgPoints1H: parseFloat(avgPoints1H.toFixed(1)),
        stdDev1H: parseFloat(stdDev1H.toFixed(1)),
        avgPointsAllowed2H: parseFloat((raw.ppg * 0.49).toFixed(1)),
        stdDev2H: parseFloat((stdDev1H * 0.95).toFixed(1)), 
        rate3P: parseFloat(raw.rate3P.toFixed(3)),
        clutchWinRate: parseFloat(raw.clutchWinRate.toFixed(2))
    };
};

const parseCSV = (csvText: string): RawTeamData[] => {
    const lines = csvText.trim().split('\n');
    const data: RawTeamData[] = [];
    
    for (let i = 1; i < lines.length; i++) {
        const currentline = lines[i].split(',');
        if (currentline.length < 6) continue;

        const obj: any = {};
        obj.name = currentline[0].trim();
        obj.abbreviation = currentline[1].trim();
        obj.pace = parseFloat(currentline[2]);
        obj.ppg = parseFloat(currentline[3]);
        obj.rate3P = parseFloat(currentline[4]);
        obj.clutchWinRate = parseFloat(currentline[5]);
        
        data.push(obj);
    }
    return data;
};

// Fetch fresh data using Gemini Search Grounding
const fetchGeminiUpdates = async (): Promise<Record<string, Partial<RawTeamData>> | null> => {
    if (!process.env.API_KEY) return null;

    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    // Detailed prompt to get exact updated stats
    const prompt = `
    Search for the updated 2024-2025 NBA Regular Season Team Statistics for all 30 teams.
    I need the most recent values for:
    1. Pace
    2. Points Per Game (PPG)
    3. 3-Point Percentage (as decimal, e.g. 0.38)
    4. Win Percentage (as decimal) - we will use this as proxy for Clutch Win Rate if unavailable.

    Return a JSON object where the key is the Team Abbreviation (e.g. "GSW") and the value is an object with keys: "pace", "ppg", "rate3P", "clutchWinRate".
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: prompt,
            config: {
                tools: [{ googleSearch: {} }],
                responseMimeType: "application/json",
            }
        });
        
        return JSON.parse(response.text || "{}");
    } catch (e) {
        console.warn("[StatsService] Gemini Live Update Failed (Offline/Quota):", e);
        return null;
    }
};

export const fetchLiveSeasonStats = async (): Promise<boolean> => {
    return new Promise(async (resolve) => {
        try {
            console.log("[StatsService] Step 1: Loading Baseline from Local CSV...");
            let currentData = parseCSV(RAW_SEASON_DATA);
            let source: DataSourceType = 'CSV';

            // Hybrid Strategy: Attempt to overlay Live Gemini Data
            console.log("[StatsService] Step 2: Attempting Gemini Live Sync...");
            const liveUpdates = await fetchGeminiUpdates();

            if (liveUpdates && Object.keys(liveUpdates).length > 0) {
                console.log(`[StatsService] Live Sync Successful. Merging ${Object.keys(liveUpdates).length} updates.`);
                source = 'HYBRID';
                
                // Merge Logic: Overlay live values onto CSV baseline
                currentData = currentData.map(team => {
                    const update = liveUpdates[team.abbreviation];
                    if (update) {
                        return {
                            ...team,
                            pace: update.pace || team.pace,
                            ppg: update.ppg || team.ppg,
                            rate3P: update.rate3P || team.rate3P,
                            clutchWinRate: update.clutchWinRate || team.clutchWinRate
                        };
                    }
                    return team;
                });
            } else {
                 console.log("[StatsService] Live Sync returned no data. Using CSV Baseline only.");
            }

            // Transform raw data into simulation vectors
            const processedStats: Record<string, TeamStats> = {};
            for (const raw of currentData) {
                processedStats[raw.abbreviation] = deriveMetrics(raw);
            }

            // Update Repository
            teamRepo.update(processedStats, source);
            resolve(true);

        } catch (error) {
            console.error("Critical error in stats pipeline:", error);
            resolve(false);
        }
    });
};