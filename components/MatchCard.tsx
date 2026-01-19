import React, { useState } from 'react';
import { Matchup, SimulationResult, TeamStats, ArbCalculation, BetRecord } from '../types';
import { SimulationEngine } from '../services/simulationEngine';
import { TrendingUp, AlertTriangle, Cpu, Edit2, Save, RotateCcw, PenLine, ArrowLeftRight, CheckCircle2 } from 'lucide-react';
import SimulationChart from './SimulationChart';
import ArbCalculator from './ArbCalculator';
import { getGeminiAnalysis } from '../services/geminiService';

interface Props {
  matchup: Matchup;
  onLogBet: (bet: BetRecord) => void;
}

// Helper to bundle the result with the team perspective
interface SideResult {
  team: 'home' | 'away';
  stats: SimulationResult;
  teamName: string;
}

const MatchCard: React.FC<Props> = ({ matchup, onLogBet }) => {
  // Lifted state for stats to allow editing
  const [homeStats, setHomeStats] = useState<TeamStats>(matchup.homeTeam);
  const [awayStats, setAwayStats] = useState<TeamStats>(matchup.awayTeam);
  
  const [isEditing, setIsEditing] = useState(false);
  
  // Dual Sim State
  const [homeSimResult, setHomeSimResult] = useState<SimulationResult | null>(null);
  const [awaySimResult, setAwaySimResult] = useState<SimulationResult | null>(null);
  const [activeSide, setActiveSide] = useState<'home' | 'away' | null>(null);
  
  const [isSimulating, setIsSimulating] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState<string>("");
  const [loadingAi, setLoadingAi] = useState(false);

  const runSimulation = () => {
    setIsSimulating(true);
    setHomeSimResult(null);
    setAwaySimResult(null);
    setActiveSide(null);

    setTimeout(() => {
      const engine = new SimulationEngine(25000);
      
      // 1. Run Sim assuming HOME is the target (P(Home Up 12+ HT & Lose))
      const resHome = engine.simulateMatch(homeStats, awayStats);
      
      // 2. Run Sim assuming AWAY is the target (P(Away Up 12+ HT & Lose))
      const resAway = engine.simulateMatch(awayStats, homeStats);

      setHomeSimResult(resHome);
      setAwaySimResult(resAway);
      
      // Auto-select the side with the higher collapse probability (The better edge)
      if (resHome.probCollapse > resAway.probCollapse) {
        setActiveSide('home');
      } else {
        setActiveSide('away');
      }

      setIsSimulating(false);
      setAiAnalysis(""); 
    }, 100);
  };

  const getActiveSimResult = (): SimulationResult | null => {
    if (activeSide === 'home') return homeSimResult;
    if (activeSide === 'away') return awaySimResult;
    return null;
  };

  const fetchAiAnalysis = async () => {
    const activeRes = getActiveSimResult();
    if (!activeRes) return;
    setLoadingAi(true);
    // Analysis is context-dependent on who we are betting on to collapse
    const target = activeSide === 'home' ? homeStats : awayStats;
    const opponent = activeSide === 'home' ? awayStats : homeStats;
    
    const text = await getGeminiAnalysis(target, opponent, activeRes.probCollapse);
    setAiAnalysis(text);
    setLoadingAi(false);
  };

  const handleStatChange = (team: 'home' | 'away', field: keyof TeamStats, value: string) => {
    const setter = team === 'home' ? setHomeStats : setAwayStats;
    
    if (field === 'name') {
      setter(prev => ({ ...prev, name: value }));
      return;
    }

    const numValue = parseFloat(value);
    setter(prev => ({
      ...prev,
      [field]: isNaN(numValue) ? 0 : numValue
    }));
  };

  const resetStats = () => {
    setHomeStats(matchup.homeTeam);
    setAwayStats(matchup.awayTeam);
    setIsEditing(false);
    setHomeSimResult(null);
    setAwaySimResult(null);
    setActiveSide(null);
  };

  // Handler to construct the bet record from calculator output
  const handleCalculatorLog = (calc: ArbCalculation, oddsStake: number, oddsHedge: number) => {
    if (!activeSide) return;

    const targetName = activeSide === 'home' ? homeStats.name : awayStats.name;

    const newBet: BetRecord = {
      id: Date.now().toString(),
      date: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }), // "19 Jan" format
      matchup: `${homeStats.name} vs ${awayStats.name}`,
      promoSide: targetName, 
      oddsStake,
      oddsHedge,
      probCollapse: calc.probCollapse,
      qualifyingLoss: calc.qualifyingLoss,
      bookie: "Stake", // Default
      outcome: 'PENDING',
      ev: calc.ev
    };
    onLogBet(newBet);
  };

  const activeResult = getActiveSimResult();

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden mb-6 shadow-sm hover:shadow-md relative transition-all duration-300">
      
      {/* Editing Overlay Indicator */}
      {isEditing && (
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-amber-400 to-indigo-500 z-10 animate-pulse"></div>
      )}

      {/* Header */}
      <div className="p-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
        <div className="flex-1">
          {isEditing ? (
            <div className="flex items-center gap-2 mb-1">
               <input 
                 type="text" 
                 value={homeStats.name}
                 onChange={(e) => handleStatChange('home', 'name', e.target.value)}
                 className="bg-white border border-slate-300 rounded px-2 py-1 text-slate-900 font-bold w-1/3 focus:border-indigo-500 outline-none"
                 placeholder="Home Team"
               />
               <span className="text-slate-400 text-sm">vs</span>
               <input 
                 type="text" 
                 value={awayStats.name}
                 onChange={(e) => handleStatChange('away', 'name', e.target.value)}
                 className="bg-white border border-slate-300 rounded px-2 py-1 text-slate-900 font-bold w-1/3 focus:border-indigo-500 outline-none"
                 placeholder="Away Team"
               />
            </div>
          ) : (
            <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
              {homeStats.name} <span className="text-slate-400 text-sm font-normal">vs</span> {awayStats.name}
            </h2>
          )}
          <p className="text-xs text-slate-500 flex items-center gap-1">
            {isEditing ? <span className="text-amber-600 font-mono">MANUAL INPUT MODE</span> : matchup.startTime}
          </p>
        </div>

        <div className="flex gap-2">
          {!isEditing ? (
             <button 
              onClick={() => setIsEditing(true)}
              className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-medium rounded transition-colors border border-slate-200"
              title="Edit Match Data"
             >
               <PenLine size={14} /> Edit Inputs
             </button>
          ) : (
            <>
              <button 
                onClick={resetStats}
                className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors"
                title="Reset to Defaults"
              >
                <RotateCcw size={16} />
              </button>
              <button 
                onClick={() => setIsEditing(false)}
                className="flex items-center gap-2 px-3 py-1.5 bg-green-600 hover:bg-green-500 text-white text-xs font-bold rounded transition-colors shadow-sm"
              >
                <Save size={14} /> Commit Data
              </button>
            </>
          )}
          
           {!activeResult && !isEditing && (
            <button 
              onClick={runSimulation}
              disabled={isSimulating}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-bold text-sm transition-all
                ${isSimulating 
                  ? 'bg-slate-100 text-slate-400 cursor-wait border border-slate-200' 
                  : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-500/20'}`}
            >
              <Cpu size={16} />
              {isSimulating ? 'Run Two-Fold Sim' : 'Simulate'}
            </button>
           )}
        </div>
      </div>

      <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Left Col: Stats & Sim Result */}
        <div className="space-y-6">
          
          {/* Team Stats Inputs / Display */}
          <div className="grid grid-cols-2 gap-4 text-sm">
            
            {/* HOME TEAM */}
            <div className={`p-3 rounded-lg border transition-all ${isEditing ? 'bg-indigo-50 border-indigo-200' : 'bg-slate-50 border-slate-200'}`}>
              <p className={`mb-2 font-bold ${isEditing ? 'text-indigo-600' : 'text-slate-600'}`}>Home ({homeStats.name})</p>
              
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Pace</span>
                  {isEditing ? (
                    <input type="number" value={homeStats.pace} onChange={(e) => handleStatChange('home', 'pace', e.target.value)} className="w-16 bg-white border border-slate-300 rounded px-1 text-right text-slate-900 focus:border-indigo-500 outline-none" />
                  ) : <span className="text-slate-900 font-mono">{homeStats.pace}</span>}
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">1H Avg Pts</span>
                  {isEditing ? (
                    <input type="number" value={homeStats.avgPoints1H} onChange={(e) => handleStatChange('home', 'avgPoints1H', e.target.value)} className="w-16 bg-white border border-slate-300 rounded px-1 text-right text-slate-900 focus:border-indigo-500 outline-none" />
                  ) : <span className="text-slate-900 font-mono">{homeStats.avgPoints1H}</span>}
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">1H StdDev</span>
                  {isEditing ? (
                    <input type="number" value={homeStats.stdDev1H} onChange={(e) => handleStatChange('home', 'stdDev1H', e.target.value)} className="w-16 bg-white border border-slate-300 rounded px-1 text-right text-slate-900 focus:border-indigo-500 outline-none" />
                  ) : <span className="text-slate-500 text-xs font-mono">{homeStats.stdDev1H}</span>}
                </div>
                <div className="flex justify-between items-center border-t border-slate-200 pt-1">
                  <span className="text-slate-500">3P Rate</span>
                  {isEditing ? (
                    <input type="number" step="0.01" value={homeStats.rate3P} onChange={(e) => handleStatChange('home', 'rate3P', e.target.value)} className="w-16 bg-white border border-slate-300 rounded px-1 text-right text-amber-600 focus:border-indigo-500 outline-none" />
                  ) : <span className="text-amber-600 font-bold">{(homeStats.rate3P * 100).toFixed(0)}%</span>}
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Clutch Win%</span>
                  {isEditing ? (
                    <input type="number" step="0.01" value={homeStats.clutchWinRate} onChange={(e) => handleStatChange('home', 'clutchWinRate', e.target.value)} className="w-16 bg-white border border-slate-300 rounded px-1 text-right text-slate-900 focus:border-indigo-500 outline-none" />
                  ) : <span className={`font-bold ${homeStats.clutchWinRate < 0.45 ? 'text-green-600' : 'text-red-600'}`}>{(homeStats.clutchWinRate * 100).toFixed(0)}%</span>}
                </div>
              </div>
            </div>

            {/* AWAY TEAM */}
            <div className={`p-3 rounded-lg border transition-all ${isEditing ? 'bg-slate-100 border-slate-300' : 'bg-slate-50 border-slate-200 opacity-80'}`}>
              <p className="mb-2 font-bold text-slate-500">Away ({awayStats.name})</p>
              
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Pace</span>
                  {isEditing ? (
                    <input type="number" value={awayStats.pace} onChange={(e) => handleStatChange('away', 'pace', e.target.value)} className="w-16 bg-white border border-slate-300 rounded px-1 text-right text-slate-900 focus:border-indigo-500 outline-none" />
                  ) : <span className="text-slate-900 font-mono">{awayStats.pace}</span>}
                </div>
                 <div className="flex justify-between items-center">
                  <span className="text-slate-500">1H Avg Pts</span>
                  {isEditing ? (
                    <input type="number" value={awayStats.avgPoints1H} onChange={(e) => handleStatChange('away', 'avgPoints1H', e.target.value)} className="w-16 bg-white border border-slate-300 rounded px-1 text-right text-slate-900 focus:border-indigo-500 outline-none" />
                  ) : <span className="text-slate-900 font-mono">{awayStats.avgPoints1H}</span>}
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">1H StdDev</span>
                  {isEditing ? (
                    <input type="number" value={awayStats.stdDev1H} onChange={(e) => handleStatChange('away', 'stdDev1H', e.target.value)} className="w-16 bg-white border border-slate-300 rounded px-1 text-right text-slate-900 focus:border-indigo-500 outline-none" />
                  ) : <span className="text-xs text-slate-500 font-mono">{awayStats.stdDev1H}</span>}
                </div>
                 <div className="flex justify-between items-center border-t border-slate-200 pt-1">
                  <span className="text-slate-500">3P Rate</span>
                  {isEditing ? (
                    <input type="number" step="0.01" value={awayStats.rate3P} onChange={(e) => handleStatChange('away', 'rate3P', e.target.value)} className="w-16 bg-white border border-slate-300 rounded px-1 text-right text-slate-900 focus:border-indigo-500 outline-none" />
                  ) : <span className="text-slate-700">{(awayStats.rate3P * 100).toFixed(0)}%</span>}
                </div>
              </div>
            </div>
          </div>

          {/* Simulation Output */}
          {activeResult && homeSimResult && awaySimResult && !isEditing && (
            <div className="space-y-4 animate-fade-in">
              
              {/* Scenario Selector */}
              <div className="flex items-center justify-between mt-2">
                 <h3 className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                    <ArrowLeftRight size={16} className="text-indigo-600"/>
                    Scenario Selector (Two-Fold)
                 </h3>
                 <span className="text-[10px] uppercase text-slate-400 font-bold">Select Target Side</span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                 {/* HOME CARD */}
                 <button 
                   onClick={() => setActiveSide('home')}
                   className={`relative p-3 rounded-lg border text-left transition-all ${activeSide === 'home' ? 'bg-indigo-50 border-indigo-300 shadow-md ring-1 ring-indigo-200' : 'bg-white border-slate-200 hover:border-indigo-200 hover:bg-slate-50'}`}
                 >
                    {activeSide === 'home' && <div className="absolute top-2 right-2 text-indigo-600"><CheckCircle2 size={16}/></div>}
                    <p className="text-[10px] text-slate-500 uppercase tracking-wider mb-1">Bet on Home</p>
                    <p className="font-bold text-slate-900 text-sm truncate pr-4">{homeStats.name}</p>
                    <div className="mt-2 flex items-baseline gap-1">
                       <span className={`text-xl font-mono font-bold ${homeSimResult.probCollapse > 0.04 ? 'text-green-600' : 'text-slate-700'}`}>
                         {(homeSimResult.probCollapse * 100).toFixed(1)}%
                       </span>
                       <span className="text-[10px] text-slate-400">Collapse Prob</span>
                    </div>
                 </button>

                 {/* AWAY CARD */}
                 <button 
                   onClick={() => setActiveSide('away')}
                   className={`relative p-3 rounded-lg border text-left transition-all ${activeSide === 'away' ? 'bg-indigo-50 border-indigo-300 shadow-md ring-1 ring-indigo-200' : 'bg-white border-slate-200 hover:border-indigo-200 hover:bg-slate-50'}`}
                 >
                    {activeSide === 'away' && <div className="absolute top-2 right-2 text-indigo-600"><CheckCircle2 size={16}/></div>}
                    <p className="text-[10px] text-slate-500 uppercase tracking-wider mb-1">Bet on Away</p>
                    <p className="font-bold text-slate-900 text-sm truncate pr-4">{awayStats.name}</p>
                    <div className="mt-2 flex items-baseline gap-1">
                       <span className={`text-xl font-mono font-bold ${awaySimResult.probCollapse > 0.04 ? 'text-green-600' : 'text-slate-700'}`}>
                         {(awaySimResult.probCollapse * 100).toFixed(1)}%
                       </span>
                       <span className="text-[10px] text-slate-400">Collapse Prob</span>
                    </div>
                 </button>
              </div>

              <div className="pt-2 border-t border-slate-100">
                 <div className="flex items-center justify-between mb-2">
                    <span className="text-xs text-slate-500">Active Distribution: <strong>{activeSide === 'home' ? homeStats.name : awayStats.name}</strong> as Target</span>
                    <span className="text-[10px] text-slate-400 font-mono">25k Runs</span>
                 </div>
                 <SimulationChart result={activeResult} />
              </div>

               {/* AI Analysis Section */}
               <div className="mt-4 pt-4 border-t border-slate-200">
                  {!aiAnalysis ? (
                    <button 
                      onClick={fetchAiAnalysis}
                      disabled={loadingAi}
                      className="text-xs text-slate-500 hover:text-indigo-600 flex items-center gap-1 transition-colors"
                    >
                      {loadingAi ? 'Asking Gemini...' : '🎲 Ask AI for Narrative Noise (Entertainment Only)'}
                    </button>
                  ) : (
                    <div className="bg-slate-50 border border-slate-200 p-3 rounded text-sm text-slate-600 italic">
                      <p className="font-semibold text-slate-400 text-[10px] uppercase mb-1">NARRATIVE CHECK (NON-SIGNAL)</p>
                      {aiAnalysis}
                    </div>
                  )}
               </div>
            </div>
          )}

          {isEditing && (
            <div className="bg-slate-50 p-4 rounded text-center text-slate-500 text-sm border border-dashed border-slate-300">
              Input data from verified sources only.
              <br/><span className="text-xs opacity-70">Model quality depends on input precision.</span>
            </div>
          )}
        </div>

        {/* Right Col: Calculator */}
        <div className="border-l border-slate-200 pl-0 lg:pl-8">
           {activeResult && activeSide && !isEditing ? (
             <ArbCalculator 
                probCollapse={activeResult.probCollapse} 
                targetTeam={activeSide === 'home' ? homeStats.name : awayStats.name}
                hedgeTeam={activeSide === 'home' ? awayStats.name : homeStats.name}
                onLogBet={handleCalculatorLog} 
             />
           ) : (
             <div className="h-full flex flex-col items-center justify-center text-slate-400 text-sm gap-2 opacity-70">
                <Cpu size={32} />
                <p>Run validation to unlock calculator</p>
             </div>
           )}
        </div>

      </div>
    </div>
  );
};

export default MatchCard;