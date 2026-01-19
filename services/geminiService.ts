import { GoogleGenAI } from "@google/genai";
import { TeamStats } from "../types";

export const getGeminiAnalysis = async (
  teamA: TeamStats, 
  teamB: TeamStats,
  probCollapse: number
): Promise<string> => {
  if (!process.env.API_KEY) {
    return "API_KEY not found in environment variables. Cannot fetch AI analysis.";
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `
  Provide a "Narrative Vibe Check" for the NBA matchup between ${teamA.name} and ${teamB.name}.
  
  Context:
  - This is for entertainment purposes only to see if there is a "Trap Game" narrative.
  - Calculated "Collapse Probability" (Lead 12+ HT, Lose FT): ${(probCollapse * 100).toFixed(2)}%.
  
  Please provide 2-3 sentences speculating on why a collapse *could* happen based on team reputation (e.g., "Doc Rivers blowing leads", "Young team inexperience", "Back-to-back fatigue"). 
  
  Disclaimer: Start the response with "Narrative Noise: " to emphasize this is not mathematical signal.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: prompt,
    });
    return response.text || "No analysis generated.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Failed to fetch AI analysis. Check API Key or connectivity.";
  }
};

export const getLiveOdds = async (
  targetTeam: string, 
  hedgeTeam: string
): Promise<{ targetOdds: number; hedgeOdds: number } | null> => {
  if (!process.env.API_KEY) {
    console.warn("API_KEY missing for odds fetch");
    return null;
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `
  Task: Find current moneyline odds for the NBA game between ${targetTeam} and ${hedgeTeam}.

  STEP 1: Perform a Google Search using EXACTLY this query string:
  "${targetTeam} vs ${hedgeTeam} odds on this game on stake.com"

  STEP 2: From the search results, identify the Moneyline (Winner) decimal odds for **${targetTeam}** specifically on Stake.com.
  
  STEP 3: Identify the best Moneyline odds for **${hedgeTeam}** from stake.com.

  Return ONLY a JSON object (no markdown, no code blocks, no text):
  {
    "targetOdds": number, // The decimal odds for ${targetTeam} on Stake.com
    "hedgeOdds": number   // The best available odds for ${hedgeTeam}
  }
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
      }
    });
    
    const text = response.text || "{}";
    const data = JSON.parse(text);
    
    if (data.targetOdds && data.hedgeOdds) {
        return {
            targetOdds: parseFloat(data.targetOdds),
            hedgeOdds: parseFloat(data.hedgeOdds)
        };
    }
    return null;
  } catch (error) {
    console.error("Gemini Odds Fetch Error:", error);
    return null;
  }
};