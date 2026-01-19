import React from 'react';
import { BookOpen, Calculator, Sigma, TrendingUp, GraduationCap, Server, Database, Activity, GitCommit, ArrowLeftRight, HelpCircle, BrainCircuit, LineChart, Globe } from 'lucide-react';

const HowItWorks: React.FC = () => {
  return (
    <div className="w-full max-w-5xl mx-auto space-y-12 pb-16 font-sans text-slate-900">
        
        {/* Header / Syllabus */}
        <div className="bg-white border-l-4 border-indigo-600 rounded-r-xl p-8 shadow-sm flex flex-col md:flex-row items-start gap-6 relative overflow-hidden">
            <div className="shrink-0 bg-indigo-50 p-4 rounded-full">
                <GraduationCap size={40} className="text-indigo-600" />
            </div>
            <div>
                <div className="flex items-center gap-2 mb-2">
                   <span className="text-xs font-bold uppercase tracking-widest text-indigo-500">Course: STATS-101</span>
                   <span className="text-xs font-mono text-slate-400">|</span>
                   <span className="text-xs text-slate-500">Prof. Algorithm</span>
                </div>
                <h1 className="text-3xl font-bold text-slate-900 mb-4">Structural Arbitrage & Stochastic Modeling</h1>
                <p className="text-lg text-slate-600 leading-relaxed max-w-3xl">
                    Welcome, class. Today we are deconstructing the <strong>NBA "Up 12, Lose Game" Promo</strong>. 
                    We are not "gambling" here; we are performing <em className="italic font-serif">risk-managed statistical validation</em>. 
                    Put away your crystal balls. We use math.
                </p>
            </div>
        </div>

        {/* MODULE 1: THE OBJECTIVE */}
        <div className="space-y-6">
            <div className="flex items-center gap-3 border-b border-slate-200 pb-3">
                <div className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center font-bold text-sm">1</div>
                <h2 className="text-xl font-bold">The Objective: Finding the "Edge"</h2>
            </div>
            
            <div className="grid md:grid-cols-2 gap-8">
                <div className="prose prose-sm text-slate-600">
                    <p className="mb-4">
                        <strong>The Problem:</strong> A Bookmaker (Account A) offers a payout if your team leads by 12+ points at Half-Time, even if they eventually lose.
                    </p>
                    <p className="mb-4">
                        <strong>The Strategy:</strong> We want to bet on a team to trigger this promo, while simultaneously betting against them (Hedging) on another platform (Account B).
                    </p>
                    <p>
                        <strong>The Goal:</strong> To find a match where the probability of a "Collapse" (Leading by 12, then Losing) is high enough that the potential double-payout outweighs the cost of setting up the hedge. This is called <strong>Positive Expected Value (+EV)</strong>.
                    </p>
                </div>
                <div className="bg-slate-50 p-6 rounded-xl border border-slate-200 flex flex-col justify-center">
                    <h3 className="text-xs font-bold uppercase text-slate-500 mb-4 tracking-wider">The "Middle" Scenario</h3>
                    <div className="space-y-3">
                        <div className="flex items-center gap-4">
                            <div className="w-24 text-right font-bold text-sm">Half Time</div>
                            <div className="flex-1 bg-white border border-slate-300 h-8 rounded relative overflow-hidden flex items-center px-3">
                                <div className="absolute left-0 top-0 h-full bg-green-100 w-3/4"></div>
                                <span className="relative z-10 text-xs font-mono text-green-800">Team A leads by 14</span>
                            </div>
                            <span className="text-green-600 font-bold text-xs">✅ PROMO PAID</span>
                        </div>
                        <div className="flex justify-center text-slate-300">
                            <ArrowLeftRight size={16} />
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="w-24 text-right font-bold text-sm">Full Time</div>
                            <div className="flex-1 bg-white border border-slate-300 h-8 rounded relative overflow-hidden flex items-center px-3">
                                <div className="absolute left-0 top-0 h-full bg-red-100 w-1/4"></div>
                                <span className="relative z-10 text-xs font-mono text-red-800">Team A Loses by 2</span>
                            </div>
                            <span className="text-indigo-600 font-bold text-xs">✅ HEDGE WINS</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        {/* MODULE 2: THE DATA */}
        <div className="space-y-6">
             <div className="flex items-center gap-3 border-b border-slate-200 pb-3">
                <div className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center font-bold text-sm">2</div>
                <h2 className="text-xl font-bold">The Ingredients: Hybrid Data Pipeline</h2>
            </div>

            <p className="text-slate-600 text-sm">
                A statistical model is only as good as its inputs ("Garbage In, Garbage Out"). We use a <strong>Hybrid approach</strong> to ensure accuracy and freshness.
            </p>

            <div className="grid md:grid-cols-3 gap-6 mt-4">
                <div className="border border-slate-200 rounded-lg p-5 hover:shadow-md transition-shadow">
                    <div className="bg-blue-50 w-10 h-10 rounded-full flex items-center justify-center mb-3">
                        <Database className="text-blue-600" size={20} />
                    </div>
                    <h3 className="font-bold text-slate-800 text-sm mb-2">1. The Baseline (Repository)</h3>
                    <p className="text-xs text-slate-500 leading-relaxed">
                        We maintain an initial in-memory database of defaults to ensure the system handles cold-starts gracefully if APIs are unreachable.
                    </p>
                </div>
                <div className="border border-slate-200 rounded-lg p-5 hover:shadow-md transition-shadow">
                    <div className="bg-purple-50 w-10 h-10 rounded-full flex items-center justify-center mb-3">
                        <Globe className="text-purple-600" size={20} />
                    </div>
                    <h3 className="font-bold text-slate-800 text-sm mb-2">2. The Pulse (ESPN API)</h3>
                    <p className="text-xs text-slate-500 leading-relaxed">
                        We connect directly to ESPN's public endpoints to fetch live records and scoring data. This allows us to rebuild the dataset automatically after every match.
                    </p>
                </div>
                <div className="border border-slate-200 rounded-lg p-5 hover:shadow-md transition-shadow">
                    <div className="bg-amber-50 w-10 h-10 rounded-full flex items-center justify-center mb-3">
                        <GitCommit className="text-amber-600" size={20} />
                    </div>
                    <h3 className="font-bold text-slate-800 text-sm mb-2">3. The Derivation</h3>
                    <p className="text-xs text-slate-500 leading-relaxed">
                        We don't just copy stats. We mathematically derive our proprietary metrics: <br/>
                        <code className="bg-slate-100 px-1 rounded text-slate-700 mt-1 block w-fit">{'Clutch% = f(Win%, PPA)'}</code>
                    </p>
                </div>
            </div>
        </div>

        {/* MODULE 3: THE MODEL */}
        <div className="space-y-6">
            <div className="flex items-center gap-3 border-b border-slate-200 pb-3">
                <div className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center font-bold text-sm">3</div>
                <h2 className="text-xl font-bold">The Engine: Monte Carlo Simulation</h2>
            </div>

            <div className="flex flex-col md:flex-row gap-8">
                <div className="flex-1 prose prose-sm text-slate-600">
                    <h4 className="font-bold text-slate-800">Why not just use averages?</h4>
                    <p>
                        Averages (e.g., "GSW scores 118 points") are useless for us. Averages hide the <em>chaos</em>. 
                        We don't care about the final score; we care about the <strong>path</strong> the score takes.
                    </p>
                    
                    <h4 className="font-bold text-slate-800 mt-4">The Monte Carlo Method</h4>
                    <p>
                        Imagine playing a video game of the match 25,000 times in 1 second.
                        In each game, we roll virtual dice to determine the score for the 1st Half and 2nd Half separately.
                    </p>
                    
                    <ul className="list-disc pl-4 space-y-2 mt-2">
                        <li><strong>Step 1 (Gaussian Distribution):</strong> We assume points scored follow a Bell Curve. Most games are near the average, some are outliers.</li>
                        <li><strong>Step 2 (The Volatility Scalar):</strong> Teams that shoot many 3-pointers (High 3P Rate) have "fatter tails" on their bell curve. They are more likely to blow teams out OR get blown out. We mathematically widen their variance.</li>
                        <li><strong>Step 3 (The Clutch Factor):</strong> If a team is up 12+ at HT, do they relax? We apply a "Choke Penalty" to their 2nd Half performance based on their proprietary Clutch Win Rate.</li>
                    </ul>
                </div>

                <div className="w-full md:w-80 shrink-0 bg-slate-900 text-slate-300 p-6 rounded-xl font-mono text-xs shadow-xl">
                    <p className="text-emerald-400 mb-2 border-b border-slate-700 pb-2">// SIMULATION LOGIC v4.2</p>
                    <div className="space-y-3">
                        <p>
                            <span className="text-purple-400">FOR</span> game <span className="text-purple-400">IN</span> 0..25000:
                        </p>
                        <div className="pl-4 border-l border-slate-700 space-y-2">
                            <p>
                                <span className="text-slate-500"># Generate 1H Scores</span><br/>
                                scoreA_1H = <span className="text-blue-400">Gaussian</span>(μ, σ_expanded)<br/>
                                scoreB_1H = <span className="text-blue-400">Gaussian</span>(μ, σ)
                            </p>
                            <p>
                                <span className="text-purple-400">IF</span> (scoreA_1H - scoreB_1H) > 12:
                            </p>
                            <div className="pl-4 border-l border-slate-700">
                                <span className="text-slate-500"># Apply 'Choke' Physics</span><br/>
                                scoreA_2H = <span className="text-blue-400">Gaussian</span>(μ - <span className="text-amber-500">decay</span>, σ)<br/>
                                <span className="text-purple-400">IF</span> FinalScoreA &lt; FinalScoreB:<br/>
                                <span className="text-green-400 pl-4">COLLAPSE_COUNT++</span>
                            </div>
                        </div>
                        <p>
                            <span className="text-purple-400">RETURN</span> COLLAPSE_COUNT / 25000
                        </p>
                    </div>
                </div>
            </div>
        </div>

        {/* MODULE 4: INTERPRETATION */}
        <div className="space-y-6">
            <div className="flex items-center gap-3 border-b border-slate-200 pb-3">
                <div className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center font-bold text-sm">4</div>
                <h2 className="text-xl font-bold">Interpretation: For the High School Student</h2>
            </div>
            
            <div className="bg-indigo-50 border border-indigo-100 p-6 rounded-xl">
                <h3 className="font-bold text-indigo-900 mb-2 flex items-center gap-2">
                    <LineChart size={18} />
                    Reading the "EV" (Expected Value)
                </h3>
                <p className="text-slate-700 text-sm mb-4">
                    The calculator gives you a number called <strong>EV</strong> (e.g., $4.50). This is the most important number.
                </p>
                <div className="grid md:grid-cols-2 gap-4">
                     <div className="bg-white p-4 rounded-lg border border-indigo-100 shadow-sm">
                        <p className="font-bold text-green-600 mb-1">Positive EV (+$)</p>
                        <p className="text-xs text-slate-500">
                            Imagine flipping a coin. If it's Heads, I give you $2.00. If it's Tails, you pay me $1.00. <br/>
                            This is a <strong>Positive EV</strong> game. Even if you lose 5 times in a row, you should keep playing because mathematically, you will win money over time.
                        </p>
                     </div>
                     <div className="bg-white p-4 rounded-lg border border-indigo-100 shadow-sm">
                        <p className="font-bold text-red-600 mb-1">Negative EV (-$)</p>
                        <p className="text-xs text-slate-500">
                            The Casino. The odds are stacked so that for every $1.00 you bet, you statistically get back $0.95. <br/>
                            Our calculator warns you if a promo bet has Negative EV. <strong>Do not bet on Negative EV.</strong>
                        </p>
                     </div>
                </div>
            </div>
        </div>

        {/* MODULE 5: GLOSSARY */}
        <div className="space-y-6">
            <div className="flex items-center gap-3 border-b border-slate-200 pb-3">
                <div className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center font-bold text-sm">5</div>
                <h2 className="text-xl font-bold">Glossary & Terminology</h2>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
                
                {/* Stats Terms */}
                <div>
                    <h3 className="flex items-center gap-2 font-bold text-slate-800 mb-4 uppercase tracking-wider text-xs">
                        <Sigma size={14} className="text-indigo-600"/> Statistics Terms
                    </h3>
                    <dl className="space-y-4">
                        <div className="bg-white p-3 rounded border border-slate-200 shadow-sm">
                            <dt className="font-bold text-indigo-700 text-sm">EV (Expected Value)</dt>
                            <dd className="text-xs text-slate-600 mt-1">The average amount one "expects" to win or lose per bet if the same bet were made infinite times.</dd>
                        </div>
                        <div className="bg-white p-3 rounded border border-slate-200 shadow-sm">
                            <dt className="font-bold text-indigo-700 text-sm">Gaussian Distribution</dt>
                            <dd className="text-xs text-slate-600 mt-1">Also known as the Bell Curve. A way to model data where most results cluster around the average.</dd>
                        </div>
                        <div className="bg-white p-3 rounded border border-slate-200 shadow-sm">
                            <dt className="font-bold text-indigo-700 text-sm">Variance / StdDev</dt>
                            <dd className="text-xs text-slate-600 mt-1">A measure of how "spread out" the scores are. High Variance = Chaos (Good for promos). Low Variance = Consistency (Bad for promos).</dd>
                        </div>
                        <div className="bg-white p-3 rounded border border-slate-200 shadow-sm">
                            <dt className="font-bold text-indigo-700 text-sm">CLV (Closing Line Value)</dt>
                            <dd className="text-xs text-slate-600 mt-1">Comparing the odds you took vs. the odds at tip-off. If you beat the closing line, you are generally a profitable bettor.</dd>
                        </div>
                    </dl>
                </div>

                {/* Basketball/Betting Terms */}
                <div>
                    <h3 className="flex items-center gap-2 font-bold text-slate-800 mb-4 uppercase tracking-wider text-xs">
                        <BrainCircuit size={14} className="text-amber-600"/> Basketball & Betting
                    </h3>
                    <dl className="space-y-4">
                        <div className="bg-white p-3 rounded border border-slate-200 shadow-sm">
                            <dt className="font-bold text-amber-700 text-sm">Hedge</dt>
                            <dd className="text-xs text-slate-600 mt-1">Placing a bet on the opposite outcome to reduce risk or lock in profit.</dd>
                        </div>
                        <div className="bg-white p-3 rounded border border-slate-200 shadow-sm">
                            <dt className="font-bold text-amber-700 text-sm">Arb (Arbitrage)</dt>
                            <dd className="text-xs text-slate-600 mt-1">Exploiting price differences between bookmakers to guarantee a profit regardless of the outcome.</dd>
                        </div>
                        <div className="bg-white p-3 rounded border border-slate-200 shadow-sm">
                            <dt className="font-bold text-amber-700 text-sm">Pace</dt>
                            <dd className="text-xs text-slate-600 mt-1">The estimated number of possessions per 48 minutes. High Pace = More chances to score.</dd>
                        </div>
                        <div className="bg-white p-3 rounded border border-slate-200 shadow-sm">
                            <dt className="font-bold text-amber-700 text-sm">Clutch Win %</dt>
                            <dd className="text-xs text-slate-600 mt-1">How often a team wins when the score is within 5 points in the final 5 minutes. A proxy for "Mental Toughness".</dd>
                        </div>
                    </dl>
                </div>
            </div>
        </div>
        
        <div className="mt-12 text-center border-t border-slate-200 pt-8 text-slate-400 text-sm italic">
            "In God we trust. All others must bring data." — W. Edwards Deming
        </div>

    </div>
  );
};

export default HowItWorks;