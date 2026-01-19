import { ArbCalculation } from '../types';
import { roundCurrency } from './mathUtils';

export const calculateStakes = (
  oddsStake: number, 
  oddsHedge: number, 
  probCollapse: number,
  maxPayout: number = 100
): ArbCalculation => {
  
  // Account A (Stake.com) - Max Payout $100 (Profit)
  // Logic from PRD: Stake calculated to hit max payout of $100.
  // Profit = Stake * (Odds - 1) = 100
  // Stake = 100 / (Odds - 1)
  const stakeA = maxPayout / (oddsStake - 1);
  
  // Account B (Hedge)
  // We want to break even if Team B wins (Hedge wins).
  // PayoutB = StakeB * OddsHedge
  // TotalCost = StakeA + StakeB
  // We want PayoutB - TotalCost = 0  => StakeB * OddsHedge = StakeA + StakeB
  // StakeB (OddsHedge - 1) = StakeA
  // StakeB = StakeA / (OddsHedge - 1)
  const stakeB = stakeA / (oddsHedge - 1);
  
  const totalOutlay = stakeA + stakeB;
  const payoutIfBWins = stakeB * oddsHedge;
  
  // Scenario 2: Team B Wins (Normal - No 12pt Lead)
  // PnL = PayoutIfBWins - TotalOutlay
  // With the perfect hedge formula above, this should be 0 or extremely close.
  // However, usually people hedge to minimize loss, not necessarily 0, dependent on odds.
  // Let's use the PRD formula: "Calculate Required Hedge for Account B to break even"
  // Which matches the logic above.
  
  const pnlBWin = payoutIfBWins - totalOutlay; // Should be ~0
  
  // Scenario 3: THE MIDDLE (Team A Leads 12+ but Loses)
  // You get paid on Account A (Promo Pay) AND Account B (Win because Team A lost)
  // Promo Payout is "Winner Paid" even if lost.
  // Account A returns: StakeA * OddsStake
  // Account B returns: StakeB * OddsHedge
  // Total Return = (StakeA * OddsStake) + (StakeB * OddsHedge)
  // Total Profit = Total Return - Total Outlay
  const totalReturnMiddle = (stakeA * oddsStake) + payoutIfBWins;
  const pnlMiddle = totalReturnMiddle - totalOutlay;

  // Expected Value of the strategy
  // EV = (P(Collapse) * MiddleProfit) + (P(Rest) * QualifyingLoss)
  // Note: Qualifying Loss is usually slightly negative due to vig/rounding or if odds don't arb perfectly.
  // In a perfect arb (OddsA and OddsB allow profit), QL is positive.
  // In a promo arb, QL is usually small negative.
  const ev = (probCollapse * pnlMiddle) + ((1 - probCollapse) * pnlBWin);

  return {
    stakeA: roundCurrency(stakeA),
    stakeB: roundCurrency(stakeB),
    qualifyingLoss: roundCurrency(pnlBWin),
    middleProfit: roundCurrency(pnlMiddle),
    isViable: true, // simplified
    probCollapse,
    ev: roundCurrency(ev)
  };
};
