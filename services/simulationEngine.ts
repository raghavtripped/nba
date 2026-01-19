import { TeamStats, SimulationResult } from '../types';
import { gaussian } from './mathUtils';

export class SimulationEngine {
  private iterations: number;

  constructor(iterations = 25000) {
    self.performance.mark('sim-start');
    this.iterations = iterations;
  }

  /**
   * Simulates the match flow to find P(Lead 12+ @ HT AND Lose FT)
   * See "HowItWorks" > "The Algorithm" for the mathematical derivation.
   */
  public simulateMatch(teamStats: TeamStats, opponentStats: TeamStats): SimulationResult {
    let promoWins = 0; // The Jackpot: Lead >= 12 HT, Lose FT
    let normalWins = 0; // Just winning normally
    let losses = 0;

    // METRIC MANIPULATION 1: The Variance Scalar
    // Logic: High 3P% teams have "Fatter Tails" in their distribution.
    // We expand the Standard Deviation based on 3P Rate.
    // 40% 3P rate -> 1.08x Multiplier on Variance.
    const varMultiplier = 1.0 + (teamStats.rate3P * 0.2); 

    for (let i = 0; i < this.iterations; i++) {
      // STEP A: The First Half (Independent Random Walk)
      // We sample from the Gaussian distribution defined by our proprietary stats.
      const t1_1h = gaussian(teamStats.avgPoints1H, teamStats.stdDev1H * varMultiplier);
      const t2_1h = gaussian(opponentStats.avgPoints1H, opponentStats.stdDev1H);
      
      const htMargin = t1_1h - t2_1h;

      // STEP B: The Conditional Fork (Did we trigger the Promo?)
      if (htMargin >= 12) {
        // STEP C: Second Half Dynamics (State Dependent)
        
        // DYNAMIC 1: Garbage Time Decay
        // Logic: As lead grows > 12, offensive urgency drops.
        // Formula: 2pts base penalty + 0.15pts per point of lead > 12.
        const leadOver12 = htMargin - 12;
        const garbageTimePenalty = 2.0 + (leadOver12 * 0.15); 
        
        // DYNAMIC 2: The Choke Factor
        // Logic: Teams with Clutch Win% < 0.50 perform WORSE under pressure.
        // We subtract points from their 2H mean based on this fragility.
        const chokeDrop = (0.5 - teamStats.clutchWinRate) * 5;
        
        // Apply penalties to Mean (μ)
        const t1_2h_mean = teamStats.avgPoints1H - chokeDrop - garbageTimePenalty;
        
        // Apply compression to Variance (σ)
        // Leading teams play conservatively -> Lower variance.
        const t1_2h_std = teamStats.stdDev2H * 0.8; 
        
        const t1_2h = gaussian(t1_2h_mean, t1_2h_std);
        
        // Opponent Logic: Rubber Band Effect
        // Trailing teams play desperate -> Higher Variance, slightly boosted Mean.
        const urgencyBoost = 4.0; 
        const t2_2h_mean = opponentStats.avgPoints1H + urgencyBoost;
        const t2_2h_std = opponentStats.stdDev2H * 1.2; 
        
        const t2_2h = gaussian(t2_2h_mean, t2_2h_std);
        
        const finalMargin = (t1_1h + t1_2h) - (t2_1h + t2_2h);
        
        if (finalMargin < 0) {
          promoWins++; // THE COLLAPSE (Target led by 12+ HT, Lost FT)
        } else {
          normalWins++; // Target led by 12+ HT, Won FT
        }
      } else {
        // NO PROMO TRIGGER
        // Normal 2nd half flow (Independent Events)
        const t1_2h = gaussian(teamStats.avgPoints1H, teamStats.stdDev2H);
        const t2_2h = gaussian(opponentStats.avgPoints1H, opponentStats.stdDev2H);
        
        const finalMargin = (t1_1h + t1_2h) - (t2_1h + t2_2h);

        if (finalMargin > 0) {
            normalWins++;
        } else {
            losses++;
        }
      }
    }

    self.performance.mark('sim-end');
    
    return {
      promoWins,
      normalWins,
      losses,
      totalIterations: this.iterations,
      probCollapse: promoWins / this.iterations,
      probWin: normalWins / this.iterations
    };
  }
}