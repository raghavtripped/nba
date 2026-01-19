# NBA Promo Validator & Arbitrage Engine

> **Status:** Production Ready  
> **Model:** Gemini 3 Pro Preview (Odds/Analysis) + ESPN API (Core Stats)  
> **Methodology:** Monte Carlo Simulation (n=25,000)

## 1. The Strategy: Structural Arbitrage

This application is **not** a prediction bot. It is a risk-management console designed to mathematically validate a specific promotional inefficiency found in NBA betting markets.

### The "Up 12" Promotion
Certain bookmakers (specifically **Stake.com**) offer a promotion: **"Winner Paid if your team leads by 12+ points at Half-Time, even if they lose the match."**

### The Objective: "The Middle"
We aim to construct a portfolio of bets where we hit a "Double Win" scenario:
1.  **Bet A (Target):** We bet on Team A to win (on the Promo Book).
2.  **Bet B (Hedge):** We bet on Team B to win (on a Sharp Book/Exchange).

**The "Middle" (The Jackpot):**
*   Team A goes up by 12+ at Half-Time. **(Payout A is triggered immediately)**.
*   Team A collapses and loses the game. **(Payout B wins)**.
*   **Result:** We win BOTH bets.

### Expected Value (EV) Calculation
To determine if this strategy is profitable, we must calculate the **Expected Value**.
Most games will result in a small "Qualifying Loss" (the cost of the hedge). We need to know if the probability of the "Collapse" is high enough to subsidize these small losses over time.

$$ EV = (P_{collapse} \times Profit_{middle}) - (P_{no\_collapse} \times Cost_{hedge}) $$

If $EV > 0$, the strategy is mathematically profitable long-term.

---

## 2. The Simulation Engine

We do not rely on simple averages. Averages hide the volatility required for a 12-point lead followed by a loss. We use a **Monte Carlo Simulation** running 25,000 iterations per matchup.

### The Algorithm
1.  **Gaussian Random Walk**: We model scoring using a Box-Muller transform based on proprietary team vectors.
2.  **Variance Scalars**: Teams with high 3-Point Rates (e.g., Boston, Golden State) are assigned higher standard deviations ("fatter tails"), making them more likely to blow out opponents OR get blown out.
3.  **The "Choke" Factor**: If a team leads by 12+ at HT in the simulation, we apply a penalty to their 2nd Half performance mean based on their **Clutch Win %** (games decided by ≤5pts in the last 5 mins).
4.  **Garbage Time Decay**: If a lead extends beyond 15+, defensive intensity drops, increasing variance for the trailing team.

---

## 3. Hybrid Data Pipeline

The application uses a **Retrieval-Augmented Generation (RAG)** approach to ensure data freshness without sacrificing speed.

### Layer 1: The Baseline (CSV)
A local cache of season averages serves as a fallback, but the primary engine operates on live data.

### Layer 2: ESPN Live Data Engine
Upon initialization, the app connects to the **ESPN Public API**.
*   **Ingestion:** Fetches raw stats (Wins, Losses, PPG, PPA) for all 30 teams.
*   **Derivation:** Mathematically derives the proprietary simulation metrics:
    *   *Pace* (estimated from total game volume).
    *   *3P% Variance* (estimated from scoring output deviation).
    *   *Clutch Stability* (regressed from Win% and Defensive Rating).
*   **Auto-Update:** This pipeline runs automatically, ensuring the model evolves after every match.

### Layer 3: Gemini Intelligence (Odds & Vibe)
The app utilizes **Google Gemini 3 Pro** for qualitative and market tasks:
*   **Odds Scraping:** Uses `googleSearch` to find real-time lines on Stake.com.
*   **Narrative Analysis:** Provides a "Vibe Check" on why a specific team might be prone to collapse (e.g., fatigue, coaching history).

---

## 4. Technical Architecture

*   **Frontend**: React 19, TypeScript, Tailwind CSS
*   **Visualization**: Recharts (Monte Carlo Distribution histograms)
*   **AI/LLM**: `@google/genai` SDK (Gemini 3 Pro Preview)
*   **Data Source**: ESPN API (v2)
*   **Icons**: Lucide React

---

## 5. Installation & Usage

### Prerequisites
*   Node.js (v18+)
*   A Google Cloud Project with the **GenAI API** enabled.
*   A valid `API_KEY`.

### Setup
1.  **Clone the repository**:
    ```bash
    git clone https://github.com/your-username/nba-promo-validator.git
    cd nba-promo-validator
    ```

2.  **Install dependencies**:
    ```bash
    npm install
    ```

3.  **Set Environment Variable**:
    The app requires `process.env.API_KEY` to function.
    ```bash
    export API_KEY="your_google_genai_api_key_here"
    ```

4.  **Run the App**:
    ```bash
    npm start
    ```

### Using the Console
1.  **Sync Data**: The app will auto-sync with ESPN on load. Look for the "ESPN LIVE (DERIVED)" indicator.
2.  **Select a Match**: Click "Simulate" on any upcoming game card.
3.  **Analyze**:
    *   **Green Bars**: Probability of the "Middle" (Collapse).
    *   **Blue Bars**: Probability of a normal win.
    *   **Red Bars**: Probability of a loss (no promo trigger).
4.  **Calculate**: If the "Collapse Probability" looks promising (usually > 4%), use the calculator on the right.
5.  **Fetch Odds**: Click "Fetch Live Odds" to let Gemini scrape Stake.com for the current lines.
6.  **Log**: Save the bet to your history to track CLV (Closing Line Value) and ROI.

---

## 6. Disclaimer

**For Educational and Analytical Purposes Only.**

This software is a statistical tool. It does not guarantee profit.
*   **Model Risk**: The simulation assumes past performance predicts future behavior. This is not always true (injuries, trades, resting players).
*   **Execution Risk**: Odds change in milliseconds. The odds displayed by Gemini may differ from the actual bookmaker interface.
*   **Account Risk**: Arbitrage betting can lead to account limitations by bookmakers.

**Gambling involves risk. Please gamble responsibly.**