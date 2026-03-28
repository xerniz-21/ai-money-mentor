import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import useFinanceStore from '../store/financeStore';
import api from '../services/api';
import AILoader from '../components/common/AILoader';
import toast from 'react-hot-toast';
import { formatINR } from '../utils/formatters';
import { Activity, AlertTriangle, Plus, Trash2, ArrowRight, TrendingUp, ArrowDownRight, ArrowUpRight, RefreshCw } from 'lucide-react';

const COLORS = ['#F5C518', '#1A8CFF', '#F472B6', '#34D399', '#A78BFA', '#FB923C', '#818CF8', '#38BDF8'];

const PortfolioXRay = () => {
  const { portfolioAnalysis, setPortfolioAnalysis } = useFinanceStore();
  const [isLoading, setIsLoading] = useState(false);
  const [funds, setFunds] = useState([{ fundName: '', investedAmount: '', currentValue: '' }]);

  const handleAddFund = () => setFunds([...funds, { fundName: '', investedAmount: '', currentValue: '' }]);
  const handleRemoveFund = (index) => setFunds(funds.filter((_, i) => i !== index));
  const handleChange = (index, field, value) => {
    const newFunds = [...funds];
    newFunds[index][field] = value;
    setFunds(newFunds);
  };

  const analyzePortfolio = async () => {
    const validFunds = funds.filter(f => f.fundName.trim() !== '');
    if (validFunds.length === 0) {
      toast.error('Please add at least one fund name');
      return;
    }

    setIsLoading(true);
    try {
      // Since backend expects file upload for CAMS statement, but we also want
      // a simple JSON-based analysis, let's send holdings directly to Gemini
      const holdings = validFunds.map(f => ({
        schemeName: f.fundName,
        investedAmount: Number(f.investedAmount) || 0,
        currentValue: Number(f.currentValue) || 0
      }));

      const res = await api.post('/api/portfolio/analyze-funds', { holdings });
      setPortfolioAnalysis(res.analysis);
      toast.success('Portfolio X-Ray complete!');
    } catch (err) {
      console.error(err);
      toast.error(err?.message || 'Analysis failed. Make sure your profile is complete.');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="h-full flex items-center justify-center">
        <AILoader messages={["Scanning mutual fund holdings...", "Calculating sector overlap...", "Analyzing risk concentration...", "Generating alternative funds..."]} />
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
      <div>
        <h1 className="text-4xl font-display font-extrabold mb-2 flex items-center gap-3">
          <Activity className="w-10 h-10 text-purple-500" /> Portfolio X-Ray
        </h1>
        <p className="text-white/60">Analyze mutual fund overlap and hidden risks.</p>
      </div>

      {!portfolioAnalysis ? (
        <div className="max-w-xl mx-auto mt-12 glass-card p-8">
          <h2 className="text-2xl font-display font-bold mb-6">Enter Your Mutual Funds</h2>
          <p className="text-sm text-white/50 mb-6">List the mutual funds you currently invest in to detect hidden overlaps and concentration risks.</p>

          <div className="space-y-4 mb-6">
            {funds.map((fund, idx) => (
              <div key={idx} className="space-y-2 bg-surface-900 p-4 rounded-xl border border-white/5">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={fund.fundName}
                    onChange={(e) => handleChange(idx, 'fundName', e.target.value)}
                    className="input-field flex-1"
                    placeholder="e.g. Parag Parikh Flexi Cap Fund Direct Growth"
                  />
                  {funds.length > 1 && (
                    <button onClick={() => handleRemoveFund(idx)} className="p-3 text-white/40 hover:text-red-400 bg-surface-800 rounded-xl border border-white/10 transition-colors">
                      <Trash2 size={20} />
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input type="number" value={fund.investedAmount} onChange={(e) => handleChange(idx, 'investedAmount', e.target.value)}
                    className="input-field text-sm" placeholder="Invested Amount (₹)" />
                  <input type="number" value={fund.currentValue} onChange={(e) => handleChange(idx, 'currentValue', e.target.value)}
                    className="input-field text-sm" placeholder="Current Value (₹)" />
                </div>
              </div>
            ))}
          </div>

          <button onClick={handleAddFund} className="flex items-center gap-2 text-primary-400 text-sm mb-8 hover:text-primary-300">
             <Plus size={16} /> Add another fund
          </button>

          <button onClick={analyzePortfolio} className="btn-primary w-full flex justify-center items-center gap-2">
            Run X-Ray Analysis <ArrowRight size={18} />
          </button>
        </div>
      ) : (
        <div className="space-y-8">
          <div className="flex justify-between items-center bg-surface-800 p-4 rounded-xl border border-white/5">
            <p className="text-white/60">Analysis complete for <span className="font-bold text-white">{portfolioAnalysis.holdings?.length || 'your'}</span> funds.</p>
            <button onClick={() => setPortfolioAnalysis(null)} className="text-sm border border-white/10 px-4 py-2 rounded-lg hover:bg-surface-900">Analyze New Portfolio</button>
          </div>

          {/* Summary Cards */}
          {portfolioAnalysis.summary && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: 'Total Invested', value: formatINR(portfolioAnalysis.summary.totalInvested, true), icon: ArrowDownRight },
                { label: 'Current Value', value: formatINR(portfolioAnalysis.summary.currentValue, true), icon: ArrowUpRight },
                { label: 'Return', value: `${portfolioAnalysis.summary.absoluteReturn?.toFixed(1) || 0}%`, icon: TrendingUp, highlight: true },
                { label: 'XIRR', value: `${portfolioAnalysis.summary.xirr?.toFixed(1) || 0}%`, icon: RefreshCw },
              ].map((stat, i) => (
                <div key={i} className={`glass-card p-5 ${stat.highlight ? 'border-primary-500/30' : ''}`}>
                  <div className="flex items-center gap-2 mb-2">
                    <stat.icon className="w-4 h-4 text-white/40" />
                    <p className="text-xs text-white/50 uppercase tracking-wider">{stat.label}</p>
                  </div>
                  <p className={`text-2xl font-mono font-bold ${stat.highlight ? 'text-primary-400' : 'text-white'}`}>{stat.value}</p>
                </div>
              ))}
            </div>
          )}

          {/* Asset Allocation */}
          {portfolioAnalysis.assetAllocation && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="glass-card p-6 min-h-[350px]">
                <h3 className="font-display font-bold text-lg mb-4">Current Asset Allocation</h3>
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie
                      data={Object.entries(portfolioAnalysis.assetAllocation.current || {}).map(([k, v]) => ({ name: k, value: v }))}
                      cx="50%" cy="50%" innerRadius={70} outerRadius={100} paddingAngle={2} dataKey="value">
                      {Object.keys(portfolioAnalysis.assetAllocation.current || {}).map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ backgroundColor: '#071428', border: '1px solid #ffffff20', borderRadius: '8px' }} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="flex flex-wrap gap-3 justify-center mt-2">
                  {Object.entries(portfolioAnalysis.assetAllocation.current || {}).map(([key, val], idx) => (
                    <div key={idx} className="flex items-center gap-1.5 text-xs">
                      <span className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></span>
                      <span className="text-white/70 capitalize">{key} ({val}%)</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="glass-card p-6">
                <h3 className="font-display font-bold text-lg mb-4">Recommended Allocation</h3>
                <div className="space-y-3">
                  {Object.entries(portfolioAnalysis.assetAllocation.recommended || {}).map(([key, val], idx) => (
                    <div key={idx} className="flex items-center justify-between">
                      <span className="text-white/70 capitalize text-sm">{key}</span>
                      <div className="flex items-center gap-4">
                        <div className="w-32 h-2 bg-surface-900 rounded-full overflow-hidden">
                          <div className="h-full rounded-full" style={{ width: `${val}%`, backgroundColor: COLORS[idx % COLORS.length] }}></div>
                        </div>
                        <span className="text-sm font-mono text-white w-10 text-right">{val}%</span>
                      </div>
                    </div>
                  ))}
                </div>
                {portfolioAnalysis.assetAllocation.deviation && (
                  <p className="text-sm text-white/50 mt-4 pt-4 border-t border-white/5">{portfolioAnalysis.assetAllocation.deviation}</p>
                )}
              </div>
            </div>
          )}

          {/* Overlap Insights */}
          {portfolioAnalysis.overlapInsights && (
            <div className="glass-card p-6 border border-yellow-500/20">
              <h3 className="font-display font-bold text-lg mb-4 flex items-center gap-2">
                <AlertTriangle className="text-yellow-400" size={20} /> Overlap Insights
              </h3>
              {portfolioAnalysis.overlapInsights.highestOverlapPair && (
                <div className="bg-surface-900 p-4 rounded-xl mb-3">
                  <p className="text-sm text-white/60 mb-1">Highest Overlap Pair:</p>
                  <p className="font-bold text-white">{portfolioAnalysis.overlapInsights.highestOverlapPair.fund1} ↔ {portfolioAnalysis.overlapInsights.highestOverlapPair.fund2}</p>
                  <p className="text-primary-400 font-mono text-lg">{portfolioAnalysis.overlapInsights.highestOverlapPair.overlap}% overlap</p>
                </div>
              )}
              {portfolioAnalysis.overlapInsights.overlapImpact && (
                <p className="text-sm text-white/60">{portfolioAnalysis.overlapInsights.overlapImpact}</p>
              )}
            </div>
          )}

          {/* Expense Ratio Drag */}
          {portfolioAnalysis.expenseRatioDrag && (
            <div className="glass-card p-6">
              <h3 className="font-display font-bold text-lg mb-3">Expense Ratio Drag</h3>
              <div className="grid grid-cols-3 gap-4 mb-3">
                <div className="bg-surface-900 p-3 rounded-xl text-center">
                  <p className="text-xs text-white/50">Weighted Avg</p>
                  <p className="text-xl font-mono text-white">{portfolioAnalysis.expenseRatioDrag.weightedAvgExpenseRatio}%</p>
                </div>
                <div className="bg-surface-900 p-3 rounded-xl text-center">
                  <p className="text-xs text-white/50">Annual Drag</p>
                  <p className="text-xl font-mono text-red-400">{formatINR(portfolioAnalysis.expenseRatioDrag.annualDragAmount)}</p>
                </div>
                <div className="bg-surface-900 p-3 rounded-xl text-center">
                  <p className="text-xs text-white/50">10-Year Drag</p>
                  <p className="text-xl font-mono text-red-400">{formatINR(portfolioAnalysis.expenseRatioDrag['10YearDragAmount'])}</p>
                </div>
              </div>
              {portfolioAnalysis.expenseRatioDrag.optimization && (
                <p className="text-sm text-white/60">{portfolioAnalysis.expenseRatioDrag.optimization}</p>
              )}
            </div>
          )}

          {/* Holdings Table */}
          {portfolioAnalysis.holdings && portfolioAnalysis.holdings.length > 0 && (
            <div className="glass-card p-6 overflow-x-auto">
              <h3 className="font-display font-bold text-lg mb-4">Fund-wise Analysis</h3>
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-white/40 text-xs uppercase tracking-wider border-b border-white/5">
                    <th className="text-left py-3 px-2">Fund</th>
                    <th className="text-right py-3 px-2">Invested</th>
                    <th className="text-right py-3 px-2">Current</th>
                    <th className="text-right py-3 px-2">Return</th>
                    <th className="text-center py-3 px-2">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {portfolioAnalysis.holdings.map((h, i) => (
                    <tr key={i} className="border-b border-white/5 hover:bg-surface-900/50">
                      <td className="py-3 px-2 font-medium text-white max-w-[200px] truncate">{h.schemeName}</td>
                      <td className="py-3 px-2 text-right font-mono text-white/70">{formatINR(h.investedAmount)}</td>
                      <td className="py-3 px-2 text-right font-mono text-white/70">{formatINR(h.currentValue)}</td>
                      <td className="py-3 px-2 text-right font-mono text-primary-400">{h.absoluteReturn?.toFixed(1) || 0}%</td>
                      <td className="py-3 px-2 text-center">
                        <span className={`text-xs font-bold px-2 py-1 rounded-full ${
                          h.recommendation === 'hold' ? 'bg-emerald-400/10 text-emerald-400' :
                          h.recommendation === 'increase' ? 'bg-blue-400/10 text-blue-400' :
                          h.recommendation === 'switch' ? 'bg-red-400/10 text-red-400' :
                          'bg-yellow-400/10 text-yellow-400'
                        }`}>{h.recommendation || 'hold'}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </motion.div>
  );
};

export default PortfolioXRay;
