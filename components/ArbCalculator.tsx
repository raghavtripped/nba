import React, { useState, useEffect } from 'react';
import { calculateStakes } from '../services/arbCalculator';
import { getLiveOdds } from '../services/geminiService';
import { ArbCalculation, BetOutcome } from '../types';
import { Calculator, DollarSign, AlertOctagon, PlusCircle, ArrowRight, Globe, RefreshCw, Zap } from 'lucide-react';

interface Props {
  probCollapse: number;
  targetTeam: string;
  hedgeTeam: string;
  onLogBet: (calc: ArbCalculation, oddsStake: number, oddsHedge: number) => void;
}

const ArbCalculator: React.FC<Props> = ({ probCollapse, targetTeam, hedgeTeam, onLogBet }) => {
  const [oddsStake, setOddsStake] = useState<string>("2.45");
  const [oddsHedge, setOddsHedge] = useState<string>("1.62");
  const [result, setResult] = useState<ArbCalculation | null>(null);
  const [isFetching, setIsFetching] = useState(false);

  useEffect(() => {
    const s = parseFloat(oddsStake);
    const h = parseFloat(oddsHedge);
    if (!isNaN(s) && !isNaN(h) && s > 1 && h > 1) {
      setResult(calculateStakes(s, h, probCollapse));
    } else {
      setResult(null);
    }
  }, [oddsStake, oddsHedge, probCollapse]);

  const handleLog = () => {
    if (result) {
      onLogBet(result, parseFloat(oddsStake), parseFloat(oddsHedge));
    }
  };

  const handleFetchOdds = async () => {
      setIsFetching(true);
      const data = await getLiveOdds(targetTeam, hedgeTeam);
      if (data) {
          setOddsStake(data.targetOdds.toString());
          setOddsHedge(data.hedgeOdds.toString());
      } else {
          // Fallback or error indication could go here, for now just log
          console.warn("Could not auto-fetch odds.");
      }
      setIsFetching(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
            <Calculator className="text-slate-400" size={20} />
            <h3 className="font-bold text-slate-800">Arb / Middle Calculator</h3>
        </div>
        <button 
            onClick={handleFetchOdds}
            disabled={isFetching}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wide border transition-all
                ${isFetching 
                    ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-wait' 
                    : 'bg-white text-indigo-600 border-indigo-200 hover:bg-indigo-50 hover:border-indigo-300 shadow-sm'}`}
        >
            {isFetching ? <RefreshCw size={12} className="animate-spin"/> : <Globe size={12} />}
            {isFetching ? 'Scanning Stake.com...' : 'Fetch Live Odds'}
        </button>
      </div>

      {/* Inputs */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-indigo-50/50 p-3 rounded-lg border border-indigo-100">
          <label className="block text-[10px] text-slate-500 mb-1 uppercase font-bold tracking-wider">
            Account 1 (Stake.com)
          </label>
          <div className="text-xs text-indigo-700 font-bold mb-2 flex items-center gap-1">
             <span className="truncate">Bet on: {targetTeam}</span>
          </div>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-mono text-xs">@</span>
            <input 
                type="number" 
                step="0.01"
                value={oddsStake}
                onChange={(e) => setOddsStake(e.target.value)}
                className="w-full bg-white border border-slate-300 text-slate-900 pl-7 pr-2 py-2 rounded focus:ring-2 focus:ring-indigo-500 outline-none font-mono text-sm font-bold shadow-sm disabled:opacity-50"
                placeholder="2.45"
                disabled={isFetching}
            />
          </div>
        </div>

        <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
          <label className="block text-[10px] text-slate-500 mb-1 uppercase font-bold tracking-wider">
            Account 2 (Hedge)
          </label>
          <div className="text-xs text-slate-700 font-bold mb-2 flex items-center gap-1">
             <span className="truncate">Bet on: {hedgeTeam}</span>
          </div>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-mono text-xs">@</span>
            <input 
                type="number" 
                step="0.01"
                value={oddsHedge}
                onChange={(e) => setOddsHedge(e.target.value)}
                className="w-full bg-white border border-slate-300 text-slate-900 pl-7 pr-2 py-2 rounded focus:ring-2 focus:ring-slate-500 outline-none font-mono text-sm font-bold shadow-sm disabled:opacity-50"
                placeholder="1.62"
                disabled={isFetching}
            />
          </div>
        </div>
      </div>

      {/* Results */}
      {result && (
        <div className="bg-white rounded-lg p-4 border border-slate-200 space-y-4 shadow-sm animate-fade-in">
          
          <div className="grid grid-cols-2 gap-4 pb-4 border-b border-slate-100 relative">
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-white p-1 rounded-full border border-slate-100 text-slate-300">
                <ArrowRight size={14} />
            </div>
            <div>
              <p className="text-[10px] text-slate-500 uppercase font-bold">Acct 1 Stake</p>
              <p className="text-xl font-bold text-indigo-600 tracking-tight">${result.stakeA}</p>
              <p className="text-[10px] text-slate-400">on {targetTeam}</p>
            </div>
            <div className="text-right">
              <p className="text-[10px] text-slate-500 uppercase font-bold">Acct 2 Stake</p>
              <p className="text-xl font-bold text-slate-700 tracking-tight">${result.stakeB}</p>
               <p className="text-[10px] text-slate-400">on {hedgeTeam}</p>
            </div>
          </div>

          <div className="space-y-2">
             <div className="flex justify-between items-center text-sm">
                <span className="text-slate-500 text-xs">Qualifying Loss (Cost)</span>
                <span className="text-red-600 font-mono text-xs font-bold">${result.qualifyingLoss}</span>
             </div>
             <div className="flex justify-between items-center text-sm">
                <span className="text-slate-500 text-xs">The Middle (Jackpot)</span>
                <span className="text-green-600 font-mono font-bold">+${result.middleProfit}</span>
             </div>
             <div className="flex justify-between items-center text-sm pt-2 border-t border-slate-100">
                <span className="text-slate-900 font-bold text-xs uppercase tracking-wide">Expected Value (EV)</span>
                <span className={`font-mono font-bold ${result.ev > 0 ? 'text-green-600' : 'text-red-600'}`}>
                  ${result.ev}
                </span>
             </div>
          </div>

          {/* Recommendation */}
          <div className={`p-3 rounded flex items-start gap-3 mt-2 ${result.ev > 2 ? 'bg-emerald-50 border border-emerald-100' : 'bg-red-50 border border-red-100'}`}>
             {result.ev > 2 ? (
                <DollarSign className="text-emerald-600 shrink-0 mt-0.5" size={16} />
             ) : (
                <AlertOctagon className="text-red-600 shrink-0 mt-0.5" size={16} />
             )}
             <div>
               <p className={`text-xs font-bold ${result.ev > 2 ? 'text-emerald-700' : 'text-red-700'}`}>
                 {result.ev > 2 ? 'POSITIVE EV DETECTED' : 'NEGATIVE EV / HIGH RISK'}
               </p>
               <p className={`text-[10px] opacity-80 leading-tight mt-1 ${result.ev > 2 ? 'text-emerald-800' : 'text-red-800'}`}>
                 {result.ev > 2 ? 'The edge covers the qualifying loss. Statistically profitable.' : 'The cost to enter is higher than the expected payout.'}
               </p>
             </div>
          </div>

          {/* Log Button */}
          <button 
             onClick={handleLog}
             className="w-full flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 text-white font-bold py-2.5 px-4 rounded-lg transition-colors shadow-sm text-xs uppercase tracking-wide mt-2"
          >
             <PlusCircle size={14} /> Commit Strategy
          </button>

        </div>
      )}
      
      {/* OpSec Warning */}
      <div className="bg-amber-50 border border-amber-100 p-3 rounded text-[10px] text-amber-800 leading-relaxed">
        <strong>Warning:</strong> Round your Acct 2 hedge bet to avoid detection (e.g., bet ${Math.ceil(result?.stakeB || 0)}). Use different devices/IPs if possible.
      </div>

    </div>
  );
};

export default ArbCalculator;