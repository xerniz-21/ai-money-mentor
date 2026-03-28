import React, { useState } from 'react';
import { motion } from 'framer-motion';
import api from '../services/api';
import AILoader from '../components/common/AILoader';
import toast from 'react-hot-toast';
import { Users, DollarSign, Handshake, ArrowRight, Shield, PiggyBank, TrendingUp } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { formatINR } from '../utils/formatters';

const CouplesPlanner = () => {
  const [analysis, setAnalysis] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const { register, handleSubmit } = useForm();

  const onSubmit = async (data) => {
    setIsLoading(true);
    try {
      const payload = {
        partner1: {
          monthlyIncome: Number(data.p1Income) || 0,
          monthlyExpenses: Number(data.p1Expenses) || 0,
          existingInvestments: Number(data.p1Investments) || 0,
          taxRegime: data.p1TaxRegime || 'new'
        },
        partner2: {
          monthlyIncome: Number(data.p2Income) || 0,
          monthlyExpenses: Number(data.p2Expenses) || 0,
          existingInvestments: Number(data.p2Investments) || 0,
          taxRegime: data.p2TaxRegime || 'new'
        },
        jointGoals: [data.sharedGoal1, data.sharedGoal2].filter(Boolean)
      };
      const res = await api.post('/api/couples/analyze', payload);
      setAnalysis(res.plan);
      toast.success('Joint strategy generated!');
    } catch (err) {
      console.error(err);
      toast.error(err?.message || 'Failed to generate plan. Complete your Financial Profile first.');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="h-full flex items-center justify-center">
        <AILoader messages={["Merging financial profiles...", "Optimizing joint tax...", "Calculating shared FIRE timeline...", "Drafting equity strategies..."]} />
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
      <div>
        <h1 className="text-4xl font-display font-extrabold mb-2 flex items-center gap-3">
          <Users className="w-10 h-10 text-pink-500" /> Couples Wealth Planner
        </h1>
        <p className="text-white/60">Combine forces. Optimize joint wealth and expenses equitably.</p>
      </div>

      {!analysis ? (
        <div className="max-w-3xl mx-auto mt-12 glass-card p-8">
          <p className="text-sm text-white/50 mb-8 border-l-4 border-primary-500 pl-4 py-2 bg-surface-900">
            Tell us about both partners' finances to generate a unified AI strategy. Data is kept private.
          </p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
            {/* Partner 1 */}
            <div>
              <h3 className="text-lg font-bold text-primary-400 mb-4">Partner 1 (You)</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm mb-1 text-white/70">Monthly Income</label>
                  <input type="number" {...register('p1Income', { required: true })} className="input-field" placeholder="₹" />
                </div>
                <div>
                  <label className="block text-sm mb-1 text-white/70">Monthly Expenses</label>
                  <input type="number" {...register('p1Expenses', { required: true })} className="input-field" placeholder="₹" />
                </div>
                <div>
                  <label className="block text-sm mb-1 text-white/70">Existing Investments</label>
                  <input type="number" {...register('p1Investments')} className="input-field" placeholder="₹" />
                </div>
              </div>
            </div>

            {/* Partner 2 */}
            <div>
              <h3 className="text-lg font-bold text-pink-400 mb-4">Partner 2</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm mb-1 text-white/70">Monthly Income</label>
                  <input type="number" {...register('p2Income', { required: true })} className="input-field" placeholder="₹" />
                </div>
                <div>
                  <label className="block text-sm mb-1 text-white/70">Monthly Expenses</label>
                  <input type="number" {...register('p2Expenses', { required: true })} className="input-field" placeholder="₹" />
                </div>
                <div>
                  <label className="block text-sm mb-1 text-white/70">Existing Investments</label>
                  <input type="number" {...register('p2Investments')} className="input-field" placeholder="₹" />
                </div>
              </div>
            </div>

            {/* Shared Goals */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm mb-1 text-white/70">Top Shared Goal #1</label>
                <input type="text" {...register('sharedGoal1')} className="input-field" placeholder="e.g. Buy a 3BHK in Bangalore" />
              </div>
              <div>
                <label className="block text-sm mb-1 text-white/70">Top Shared Goal #2</label>
                <input type="text" {...register('sharedGoal2')} className="input-field" placeholder="e.g. FIRE by 45" />
              </div>
            </div>

            <button type="submit" className="btn-primary w-full flex justify-center items-center gap-2 mt-4">
               Generate Joint Strategy <ArrowRight size={18} />
            </button>
          </form>
        </div>
      ) : (
        <div className="max-w-4xl mx-auto space-y-6 mt-8">
           <div className="flex justify-between items-center bg-surface-800 p-4 rounded-xl border border-white/5 mb-6">
             <h3 className="font-bold text-xl text-white">AI Joint Strategy</h3>
             <button onClick={() => setAnalysis(null)} className="text-sm border border-white/10 px-4 py-2 rounded-lg hover:bg-surface-900">Edit Partner Info</button>
           </div>

           {/* Combined Snapshot */}
           {analysis.combinedSnapshot && (
             <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
               {[
                 { label: 'Total Income', value: formatINR(analysis.combinedSnapshot.totalIncome) },
                 { label: 'Total Expenses', value: formatINR(analysis.combinedSnapshot.totalExpenses) },
                 { label: 'Investable Amount', value: formatINR(analysis.combinedSnapshot.totalInvestableAmount), highlight: true },
                 { label: 'Combined Net Worth', value: formatINR(analysis.combinedSnapshot.combinedNetWorth) },
                 { label: 'Total EMIs', value: formatINR(analysis.combinedSnapshot.totalEMIs) },
                 { label: 'Growth Target', value: formatINR(analysis.combinedSnapshot.netWorthGrowthTarget) },
               ].map((item, i) => (
                 <div key={i} className={`glass-card p-4 ${item.highlight ? 'border-primary-500/30' : ''}`}>
                   <p className="text-xs text-white/50 uppercase tracking-wider mb-1">{item.label}</p>
                   <p className={`text-xl font-mono font-bold ${item.highlight ? 'text-primary-400' : 'text-white'}`}>{item.value}</p>
                 </div>
               ))}
             </div>
           )}

           {/* HRA Optimization */}
           {analysis.hraOptimization && (
             <div className="glass-card p-6 border border-emerald-500/20">
               <h3 className="flex items-center gap-2 font-display font-bold text-lg mb-3 text-emerald-400">
                 <PiggyBank size={20} /> HRA Optimization
               </h3>
               <p className="text-white/80 mb-2">{analysis.hraOptimization.recommendation}</p>
               <p className="text-sm text-primary-400 font-mono">Annual Saving: {formatINR(analysis.hraOptimization.annualSaving)}</p>
             </div>
           )}

           {/* SIP Split Strategy */}
           {analysis.sipSplitStrategy && analysis.sipSplitStrategy.length > 0 && (
             <div>
               <h3 className="text-xl font-bold font-display mb-4 flex items-center gap-2">
                 <TrendingUp className="text-primary-400" size={20} /> SIP Split Strategy
               </h3>
               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 {analysis.sipSplitStrategy.map((sip, i) => (
                   <div key={i} className="glass-card p-5">
                     <h4 className="font-bold text-white mb-2">{sip.goal}</h4>
                     <div className="grid grid-cols-2 gap-2 text-sm mb-2">
                       <div className="bg-surface-900 p-2 rounded"><span className="text-white/50">Partner 1:</span> <span className="text-primary-400 font-mono">{formatINR(sip.partner1Amount)}</span></div>
                       <div className="bg-surface-900 p-2 rounded"><span className="text-white/50">Partner 2:</span> <span className="text-pink-400 font-mono">{formatINR(sip.partner2Amount)}</span></div>
                     </div>
                     <p className="text-xs text-white/50">{sip.taxReason}</p>
                   </div>
                 ))}
               </div>
             </div>
           )}

           {/* Insurance */}
           {analysis.insuranceOptimization && (
             <div className="glass-card p-6 border border-blue-500/20">
               <h3 className="flex items-center gap-2 font-display font-bold text-lg mb-3 text-blue-400">
                 <Shield size={20} /> Insurance Optimization
               </h3>
               {analysis.insuranceOptimization.termInsurance?.map((t, i) => (
                 <div key={i} className="flex justify-between text-sm mb-2 bg-surface-900 p-3 rounded">
                   <span className="text-white/70">{t.partner}</span>
                   <span className="text-white">Current: {formatINR(t.currentCover)} → Recommended: <span className="text-primary-400">{formatINR(t.recommendedCover)}</span></span>
                 </div>
               ))}
               {analysis.insuranceOptimization.healthInsurance && (
                 <p className="text-sm text-white/70 mt-2">{analysis.insuranceOptimization.healthInsurance.recommendation}</p>
               )}
             </div>
           )}

           {/* Key Conversations */}
           {analysis.keyConversationsToHave && analysis.keyConversationsToHave.length > 0 && (
             <div className="glass-card p-6">
               <h3 className="font-display font-bold text-lg mb-4 text-pink-400">💬 Key Conversations to Have</h3>
               <ul className="space-y-2">
                 {analysis.keyConversationsToHave.map((c, i) => (
                   <li key={i} className="flex gap-2 text-sm text-white/70 items-start">
                     <span className="w-1.5 h-1.5 rounded-full bg-pink-400 mt-1.5 shrink-0"></span>
                     <span>{c}</span>
                   </li>
                 ))}
               </ul>
             </div>
           )}
        </div>
      )}
    </motion.div>
  );
};

export default CouplesPlanner;
