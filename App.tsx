import React, { useState, useEffect } from 'react';
import MatchCard from './components/MatchCard';
import BetHistoryTable from './components/BetHistoryTable';
import HowItWorks from './components/HowItWorks';
import { fetchLiveSchedule } from './services/nbaDataService';
import { fetchLiveSeasonStats } from './services/statsService';
import { teamRepo } from './constants';
import { Matchup, BetRecord } from './types';
import { ShieldCheck, TerminalSquare, Info, History, Wifi, Archive, RefreshCw, BookOpen, Database, Zap, FileText, Globe } from 'lucide-react';

type Tab = 'validator' | 'history' | 'archive' | 'strategy';

const App: React.FC = () => {
  const [betHistory, setBetHistory] = useState<BetRecord[]>([]);
  const [activeTab, setActiveTab] = useState<Tab>('validator');
  
  // Data State
  const [upcomingMatches, setUpcomingMatches] = useState<Matchup[]>([]);
  const [archivedMatches, setArchivedMatches] = useState<Matchup[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [lastRefreshed, setLastRefreshed] = useState<string>('');
  
  // Repo State
  const [repoStatus, setRepoStatus] = useState(teamRepo.getStatus());
  const [isSyncingStats, setIsSyncingStats] = useState(false);

  // Core System Loop
  const performFullSync = async () => {
     setIsLoading(true);
     
     // 1. Stats Sync (Hybrid: CSV + Gemini)
     // We run this every refresh to catch post-match updates
     if (!isSyncingStats) {
         setIsSyncingStats(true);
         await fetchLiveSeasonStats(); // This updates the singleton teamRepo
         setRepoStatus(teamRepo.getStatus());
         setIsSyncingStats(false);
     }

     // 2. Schedule Sync
     const matches = await fetchLiveSchedule();
     
     const active = matches.filter(m => m.status !== 'FINISHED').slice(0, 10);
     const past = matches.filter(m => m.status === 'FINISHED');
     
     setUpcomingMatches(active);
     setArchivedMatches(past);
     setLastRefreshed(new Date().toLocaleTimeString());
     setIsLoading(false);
  };

  useEffect(() => {
    performFullSync();
    
    // Auto-Refresh Loop (5 minutes)
    // This keeps both the schedule AND the team stats fresh
    const interval = setInterval(performFullSync, 300000);
    return () => clearInterval(interval);
  }, []);

  const handleLogBet = (newBet: BetRecord) => {
    setBetHistory(prev => [newBet, ...prev]);
  };

  const handleUpdateBet = (id: string, updates: Partial<BetRecord>) => {
    setBetHistory(prev => prev.map(bet => bet.id === id ? { ...bet, ...updates } : bet));
  };

  const handleDeleteBet = (id: string) => {
    setBetHistory(prev => prev.filter(bet => bet.id !== id));
  };

  const getDataSourceLabel = () => {
      if (isSyncingStats) return "SYNCING...";
      switch (repoStatus.dataSource) {
          case 'HYBRID': return "HYBRID: CSV + LIVE";
          case 'CSV': return "LOCAL CSV (OFFLINE)";
          default: return "FALLBACK VECTORS";
      }
  };

  const getDataSourceIcon = () => {
      if (isSyncingStats) return <RefreshCw size={10} className="animate-spin" />;
      if (repoStatus.dataSource === 'HYBRID') return <Globe size={10} />;
      return <FileText size={10} />;
  };

  const renderTabContent = () => {
    switch(activeTab) {
      case 'validator':
        return (
          <div className="space-y-6 animate-fade-in">
             {/* Intro / Compliance */}
            <div className="p-4 bg-white border border-slate-200 rounded-lg flex gap-4 items-start mb-6 shadow-sm">
              <ShieldCheck className="text-emerald-600 shrink-0 mt-0.5" size={20} />
              <div>
                <h3 className="text-sm font-bold text-slate-900">System Operator Briefing</h3>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed max-w-3xl">
                  <strong className="text-indigo-600">Hybrid Data Engine:</strong> System loads baseline stats from local CSV, then overlays live updates via Gemini Search after every cycle.
                  <strong className="text-amber-600 ml-1">Action Required:</strong> Manually input real-time odds for calculations.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                Analysis Console
                <span className="text-xs font-normal text-slate-600 bg-slate-100 px-2 py-0.5 rounded-full border border-slate-200">
                  Next 10 Games
                </span>
              </h2>
              <div className="flex gap-4 items-center">
                 {/* Stats Status Indicator */}
                 <div className={`flex items-center gap-1 text-[10px] font-mono px-2 py-1 rounded border transition-colors
                    ${repoStatus.dataSource === 'HYBRID' 
                        ? 'bg-indigo-50 text-indigo-700 border-indigo-200' 
                        : 'bg-amber-50 text-amber-700 border-amber-200'
                    }`}>
                    {getDataSourceIcon()}
                    {getDataSourceLabel()}
                 </div>

                 <button 
                    onClick={performFullSync}
                    disabled={isLoading}
                    className="flex items-center gap-2 text-xs text-indigo-600 hover:text-indigo-500 transition-colors"
                >
                    <RefreshCw size={14} className={isLoading ? "animate-spin" : ""} />
                    {isLoading ? "Fetching..." : `Refreshed: ${lastRefreshed}`}
                </button>
              </div>
            </div>

            {upcomingMatches.length === 0 && !isLoading ? (
              <div className="p-12 text-center border border-dashed border-slate-300 rounded-xl">
                <p className="text-slate-500">No upcoming games scheduled.</p>
              </div>
            ) : (
              upcomingMatches.map((match) => (
                <MatchCard key={match.id} matchup={match} onLogBet={handleLogBet} />
              ))
            )}
          </div>
        );

      case 'history':
        return (
          <div className="space-y-6 animate-fade-in">
             <div className="flex items-center justify-between border-b border-slate-200 pb-4">
               <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                 <History className="text-indigo-600" />
                 Bet History
               </h2>
               <p className="text-xs text-slate-500">Ground Truth Tracking</p>
             </div>
             
             <BetHistoryTable 
               bets={betHistory} 
               onUpdateBet={handleUpdateBet}
               onDeleteBet={handleDeleteBet}
             />
          </div>
        );

      case 'archive':
        return (
          <div className="space-y-6 animate-fade-in">
             <div className="flex items-center justify-between border-b border-slate-200 pb-4">
               <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                 <Archive className="text-indigo-600" />
                 Match Archive
               </h2>
               <span className="text-xs text-slate-500">Auto-archived after finish</span>
             </div>
             
             {archivedMatches.length === 0 ? (
                <div className="p-12 text-center border border-dashed border-slate-300 rounded-xl">
                  <p className="text-slate-500">No archived matches yet.</p>
                </div>
             ) : (
               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {archivedMatches.map(match => (
                    <div key={match.id} className="p-4 bg-white border border-slate-200 rounded flex justify-between items-center opacity-75 hover:opacity-100 transition-all shadow-sm">
                      <div>
                        <p className="text-sm font-bold text-slate-800">{match.homeTeam.name} vs {match.awayTeam.name}</p>
                        <p className="text-xs text-slate-500">{match.startTime}</p>
                      </div>
                      <span className="text-xs bg-slate-100 px-2 py-1 rounded text-slate-500 border border-slate-200">FINISHED</span>
                    </div>
                  ))}
               </div>
             )}
          </div>
        );

      case 'strategy':
        return (
          <div className="animate-fade-in">
            <HowItWorks />
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-indigo-100 selection:text-indigo-900">
      
      {/* Navbar */}
      <nav className="border-b border-slate-200 bg-white/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-slate-100 p-1.5 rounded-lg border border-slate-200">
              <TerminalSquare size={20} className="text-indigo-600" />
            </div>
            <span className="font-bold text-lg tracking-tight text-slate-900 hidden sm:block">
              NBA <span className="text-indigo-600">Promo Validator</span>
            </span>
            <span className="font-bold text-lg tracking-tight text-slate-900 sm:hidden">
              Promo<span className="text-indigo-600">Val</span>
            </span>
          </div>
          
          {/* Desktop Tab Nav */}
          <div className="hidden md:flex items-center bg-slate-100 p-1 rounded-lg border border-slate-200">
            <button 
              onClick={() => setActiveTab('validator')}
              className={`px-4 py-1.5 rounded-md text-xs font-bold transition-all flex items-center gap-2 ${activeTab === 'validator' ? 'bg-white text-indigo-600 shadow-sm border border-slate-200' : 'text-slate-500 hover:text-slate-900 hover:bg-white/50'}`}
            >
              <TerminalSquare size={14} /> Console
            </button>
            <button 
              onClick={() => setActiveTab('history')}
              className={`px-4 py-1.5 rounded-md text-xs font-bold transition-all flex items-center gap-2 ${activeTab === 'history' ? 'bg-white text-indigo-600 shadow-sm border border-slate-200' : 'text-slate-500 hover:text-slate-900 hover:bg-white/50'}`}
            >
              <History size={14} /> Bets
              {betHistory.length > 0 && <span className="bg-indigo-600 text-white text-[10px] px-1.5 rounded-full">{betHistory.length}</span>}
            </button>
            <button 
              onClick={() => setActiveTab('archive')}
              className={`px-4 py-1.5 rounded-md text-xs font-bold transition-all flex items-center gap-2 ${activeTab === 'archive' ? 'bg-white text-indigo-600 shadow-sm border border-slate-200' : 'text-slate-500 hover:text-slate-900 hover:bg-white/50'}`}
            >
              <Archive size={14} /> Archive
            </button>
            <button 
              onClick={() => setActiveTab('strategy')}
              className={`px-4 py-1.5 rounded-md text-xs font-bold transition-all flex items-center gap-2 ${activeTab === 'strategy' ? 'bg-white text-indigo-600 shadow-sm border border-slate-200' : 'text-slate-500 hover:text-slate-900 hover:bg-white/50'}`}
            >
              <BookOpen size={14} /> Strategy
            </button>
          </div>

          <div className="flex items-center gap-4 text-xs font-mono text-slate-500">
             <span className="flex items-center gap-1 text-emerald-600">
               <Zap size={14} className={isSyncingStats ? "animate-spin text-amber-500" : ""} />
               <span className="hidden sm:inline">DATA STREAM: {getDataSourceLabel()}</span>
             </span>
          </div>
        </div>

        {/* Mobile Tab Nav (Scrollable) */}
        <div className="md:hidden border-t border-slate-200 overflow-x-auto bg-white">
          <div className="flex p-2 gap-2 min-w-max">
            <button 
              onClick={() => setActiveTab('validator')}
              className={`px-3 py-1.5 rounded-md text-xs font-bold whitespace-nowrap flex items-center gap-2 ${activeTab === 'validator' ? 'bg-indigo-50 text-indigo-700 border border-indigo-100' : 'bg-white text-slate-500 border border-slate-200'}`}
            >
              <TerminalSquare size={14} /> Console
            </button>
            <button 
              onClick={() => setActiveTab('history')}
              className={`px-3 py-1.5 rounded-md text-xs font-bold whitespace-nowrap flex items-center gap-2 ${activeTab === 'history' ? 'bg-indigo-50 text-indigo-700 border border-indigo-100' : 'bg-white text-slate-500 border border-slate-200'}`}
            >
              <History size={14} /> History
            </button>
            <button 
              onClick={() => setActiveTab('archive')}
              className={`px-3 py-1.5 rounded-md text-xs font-bold whitespace-nowrap flex items-center gap-2 ${activeTab === 'archive' ? 'bg-indigo-50 text-indigo-700 border border-indigo-100' : 'bg-white text-slate-500 border border-slate-200'}`}
            >
              <Archive size={14} /> Archive
            </button>
            <button 
              onClick={() => setActiveTab('strategy')}
              className={`px-3 py-1.5 rounded-md text-xs font-bold whitespace-nowrap flex items-center gap-2 ${activeTab === 'strategy' ? 'bg-indigo-50 text-indigo-700 border border-indigo-100' : 'bg-white text-slate-500 border border-slate-200'}`}
            >
              <BookOpen size={14} /> Strategy
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {renderTabContent()}
      </main>
      
      <footer className="border-t border-slate-200 mt-12 py-8 text-center text-slate-500 text-xs">
        <p>&copy; 2025 Promo Validator Console. Use as a mathematical filter, not financial advice.</p>
      </footer>
    </div>
  );
};

export default App;