import React, { useState } from 'react';
import { BetRecord, BetOutcome } from '../types';
import { Trash2, Save, FileSpreadsheet } from 'lucide-react';

interface Props {
  bets: BetRecord[];
  onUpdateBet: (id: string, updates: Partial<BetRecord>) => void;
  onDeleteBet: (id: string) => void;
}

const BetHistoryTable: React.FC<Props> = ({ bets, onUpdateBet, onDeleteBet }) => {
  const [editingId, setEditingId] = useState<string | null>(null);

  // Summary Metrics
  const totalBets = bets.length;
  const doubleWins = bets.filter(b => b.outcome === 'DOUBLE_WIN').length;
  const hitRate = totalBets > 0 ? (doubleWins / totalBets) * 100 : 0;
  
  const avgQL = totalBets > 0 
    ? bets.reduce((acc, b) => acc + b.qualifyingLoss, 0) / totalBets 
    : 0;
    
  const avgEV = totalBets > 0 
    ? bets.reduce((acc, b) => acc + b.ev, 0) / totalBets 
    : 0;

  // CLV Calculation: (Taken / Closing) - 1
  const betsWithCLV = bets.filter(b => b.closingOdds && b.closingOdds > 0);
  const avgCLV = betsWithCLV.length > 0
    ? betsWithCLV.reduce((acc, b) => acc + ((b.oddsStake / (b.closingOdds || b.oddsStake)) - 1), 0) / betsWithCLV.length
    : 0;

  const getStatusColor = (outcome: BetOutcome) => {
    switch (outcome) {
      case 'DOUBLE_WIN': return 'bg-green-100 text-green-700 border-green-200';
      case 'PROMO_ONLY': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'HEDGE_ONLY': return 'bg-slate-100 text-slate-600 border-slate-200';
      case 'FULL_LOSS': return 'bg-red-100 text-red-700 border-red-200';
      default: return 'bg-white text-slate-500 border-slate-200';
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Summary Strip */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
         <div className="bg-white p-3 rounded-lg border border-slate-200 shadow-sm">
            <p className="text-[10px] text-slate-500 uppercase tracking-wider">Total Bets</p>
            <p className="text-xl font-bold text-slate-900">{totalBets}</p>
         </div>
         <div className="bg-white p-3 rounded-lg border border-slate-200 shadow-sm">
            <p className="text-[10px] text-slate-500 uppercase tracking-wider">Hit Rate (Double)</p>
            <p className="text-xl font-bold text-green-600">{hitRate.toFixed(1)}%</p>
         </div>
         <div className="bg-white p-3 rounded-lg border border-slate-200 shadow-sm">
            <p className="text-[10px] text-slate-500 uppercase tracking-wider">Avg Qual. Loss</p>
            <p className="text-xl font-bold text-red-600">${avgQL.toFixed(2)}</p>
         </div>
         <div className="bg-white p-3 rounded-lg border border-slate-200 shadow-sm">
            <p className="text-[10px] text-slate-500 uppercase tracking-wider">Avg Edge (EV)</p>
            <p className="text-xl font-bold text-indigo-600">${avgEV.toFixed(2)}</p>
         </div>
         <div className="bg-white p-3 rounded-lg border border-slate-200 shadow-sm relative overflow-hidden">
            <p className="text-[10px] text-slate-500 uppercase tracking-wider">Avg CLV</p>
            <p className="text-xl font-bold text-amber-500">+{ (avgCLV * 100).toFixed(1) }%</p>
            <div className="absolute -right-2 -bottom-4 opacity-10">
              <FileSpreadsheet size={64} className="text-slate-400"/>
            </div>
         </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
              <tr>
                <th className="px-4 py-3 font-medium text-xs uppercase">Date</th>
                <th className="px-4 py-3 font-medium text-xs uppercase">Matchup / Promo</th>
                <th className="px-4 py-3 font-medium text-xs uppercase text-right">Odds (A/B)</th>
                <th className="px-4 py-3 font-medium text-xs uppercase text-right">Collapse %</th>
                <th className="px-4 py-3 font-medium text-xs uppercase text-right">Closing Odds</th>
                <th className="px-4 py-3 font-medium text-xs uppercase text-right">CLV</th>
                <th className="px-4 py-3 font-medium text-xs uppercase text-center">Outcome</th>
                <th className="px-4 py-3 font-medium text-xs uppercase text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {bets.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-slate-500 italic">
                    No bets logged yet. Use the "Log Strategy" button in the calculator.
                  </td>
                </tr>
              ) : (
                bets.map((bet) => (
                  <tr key={bet.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3 text-slate-500 font-mono text-xs">{bet.date}</td>
                    <td className="px-4 py-3">
                      <div className="font-bold text-slate-900">{bet.matchup}</div>
                      <div className="text-xs text-indigo-600">{bet.promoSide} <span className="text-slate-400">on {bet.bookie}</span></div>
                    </td>
                    <td className="px-4 py-3 text-right font-mono">
                      <span className="text-indigo-600">@{bet.oddsStake.toFixed(2)}</span>
                      <span className="text-slate-300 mx-1">/</span>
                      <span className="text-slate-400">@{bet.oddsHedge.toFixed(2)}</span>
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-green-600">
                      {(bet.probCollapse * 100).toFixed(1)}%
                    </td>
                    <td className="px-4 py-3 text-right">
                       <input 
                         type="number"
                         step="0.01"
                         className="w-16 bg-white border border-slate-300 rounded px-1 py-0.5 text-right text-slate-700 text-xs focus:border-indigo-500 outline-none"
                         value={bet.closingOdds || ''}
                         placeholder="-"
                         onChange={(e) => onUpdateBet(bet.id, { closingOdds: parseFloat(e.target.value) })}
                       />
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-bold text-amber-600">
                       {bet.closingOdds ? (
                         `+${(((bet.oddsStake / bet.closingOdds) - 1) * 100).toFixed(1)}%`
                       ) : <span className="text-slate-400">-</span>}
                    </td>
                    <td className="px-4 py-3 text-center">
                       <select 
                         value={bet.outcome}
                         onChange={(e) => onUpdateBet(bet.id, { outcome: e.target.value as BetOutcome })}
                         className={`text-xs font-bold px-2 py-1 rounded border outline-none appearance-none cursor-pointer text-center w-full ${getStatusColor(bet.outcome)}`}
                       >
                         <option value="PENDING">PENDING</option>
                         <option value="DOUBLE_WIN">DOUBLE WIN</option>
                         <option value="PROMO_ONLY">PROMO ONLY</option>
                         <option value="HEDGE_ONLY">HEDGE ONLY</option>
                         <option value="FULL_LOSS">FULL LOSS</option>
                       </select>
                    </td>
                    <td className="px-4 py-3 text-center">
                       <button 
                         onClick={() => onDeleteBet(bet.id)}
                         className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                         title="Delete Record"
                       >
                         <Trash2 size={14} />
                       </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default BetHistoryTable;