import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import useFinanceStore from '../store/financeStore';
import api from '../services/api';
import AILoader from '../components/common/AILoader';
import { formatINR } from '../utils/formatters';
import toast from 'react-hot-toast';
import { Flame, Plus, Target, CheckCircle2 } from 'lucide-react';

const FirePlanner = () => {
  const { fireRoadmap, setFireRoadmap } = useFinanceStore();
  const [goals, setGoals] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSavingGoal, setIsSavingGoal] = useState(false);
  const [showGoalForm, setShowGoalForm] = useState(false);

  const handleAddGoal = async (e) => {
    e.preventDefault();
    setIsSavingGoal(true);
    const formData = new FormData(e.target);
    const newGoal = {
      name: formData.get('name'),
      targetAmount: Number(formData.get('targetAmount')),
      targetYear: Number(formData.get('targetYear')),
      type: formData.get('type') || 'other',
      priority: formData.get('priority') || 'high'
    };
    try {
      await api.post('/api/fire/goals', newGoal);
      fetchGoals();
      setShowGoalForm(false);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSavingGoal(false);
    }
  };

  const fetchGoals = async () => {
    try {
      const res = await api.get('/api/fire/goals');
      setGoals(res.goals);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchGoals();
  }, []);

  const generateRoadmap = async () => {
    setIsLoading(true);
    try {
      const res = await api.get('/api/fire/roadmap');
      setFireRoadmap(res.roadmap);
      toast.success('AI Roadmap generated successfully!');
    } catch (err) {
      console.error(err);
      toast.error(err.message || 'Please complete your Financial Profile in Onboarding first!');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="h-full flex items-center justify-center">
        <AILoader messages={["Computing FIRE Number...", "Projecting corpus growth...", "Optimizing SIP allocations...", "Building timeline..."]} />
      </div>
    );
  }

  const chartData = fireRoadmap?.yearlyProjections?.map(p => ({
    year: p.year,
    Corpus: p.corpus,
    Target: fireRoadmap.fireNumber
  })) || [];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-4xl font-display font-extrabold mb-2 flex items-center gap-3">
            <Flame className="w-10 h-10 text-orange-500" /> FIRE Planner
          </h1>
          <p className="text-white/60">Financial Independence, Retire Early strategy generator.</p>
        </div>
        {!fireRoadmap && goals.length > 0 && (
          <button onClick={generateRoadmap} className="btn-primary">
            Generate AI Roadmap
          </button>
        )}
      </div>

      {fireRoadmap ? (
        <div className="space-y-8">
          {/* Top Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[
              { label: 'FIRE Number', value: formatINR(fireRoadmap.fireNumber, true), color: 'text-primary-400' },
              { label: 'Current Corpus', value: formatINR(fireRoadmap.currentCorpus, true), color: 'text-white' },
              { label: 'Monthly SIP Gap', value: formatINR(fireRoadmap.monthlyGap), color: fireRoadmap.monthlyGap > 0 ? 'text-red-400' : 'text-emerald-400' },
              { label: 'Projected Retirement', value: `Age ${fireRoadmap.projectedRetirementAge}`, color: 'text-accent-light' }
            ].map((stat, i) => (
              <motion.div 
                key={i} 
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
                className="glass-card p-6"
              >
                <p className="text-sm font-semibold text-white/50 uppercase tracking-wider mb-2">{stat.label}</p>
                <p className={`text-3xl font-display font-bold ${stat.color}`}>{stat.value}</p>
              </motion.div>
            ))}
          </div>

          {/* Area Chart */}
          <div className="glass-card p-6 h-96">
             <h3 className="font-display font-bold text-lg mb-6">Corpus Projection</h3>
             <ResponsiveContainer width="100%" height="100%">
               <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                 <defs>
                   <linearGradient id="colorCorpus" x1="0" y1="0" x2="0" y2="1">
                     <stop offset="5%" stopColor="#F5C518" stopOpacity={0.8}/>
                     <stop offset="95%" stopColor="#F5C518" stopOpacity={0}/>
                   </linearGradient>
                 </defs>
                 <XAxis dataKey="year" stroke="#ffffff40" tick={{ fill: '#ffffff80', fontSize: 12 }} />
                 <YAxis stroke="#ffffff40" tickFormatter={(val) => formatINR(val, true)} tick={{ fill: '#ffffff80', fontSize: 12 }} />
                 <Tooltip 
                   contentStyle={{ backgroundColor: '#071428', border: '1px solid #1A8CFF', borderRadius: '8px' }}
                   formatter={(val) => formatINR(val, true)}
                 />
                 <ReferenceLine y={fireRoadmap.fireNumber} label={{ position: 'top', value: 'FIRE Target', fill: '#1A8CFF', fontSize: 12 }} stroke="#1A8CFF" strokeDasharray="3 3" />
                 <Area type="monotone" dataKey="Corpus" stroke="#F5C518" strokeWidth={3} fillOpacity={1} fill="url(#colorCorpus)" />
               </AreaChart>
             </ResponsiveContainer>
          </div>

          {/* SIP Breakdown */}
          <div>
            <h3 className="text-xl font-bold font-display mb-4">Recommended SIP Strategy</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {fireRoadmap.sipBreakdown.map((sip, idx) => (
                <div key={idx} className="glass-card p-5 relative overflow-hidden group">
                   <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-primary-400 to-accent" />
                   <h4 className="font-bold text-lg mb-1">{sip.fundCategory}</h4>
                   <p className="text-2xl font-mono text-primary-400 mb-3">{formatINR(sip.monthlyAmount)}<span className="text-sm text-white/50">/mo</span></p>
                   <p className="text-sm text-white/70 mb-4">{sip.rationale}</p>
                   <div className="space-y-2">
                     <p className="text-xs font-semibold text-white/40 uppercase">Suggested Funds</p>
                     {sip.suggestedFunds.map((fund, i) => (
                       <div key={i} className="flex justify-between items-center text-sm p-2 bg-surface-900 rounded border border-white/5">
                         <span className="truncate mr-2 font-medium">{fund.name}</span>
                         <span className="text-accent-light shrink-0 font-mono text-xs">{fund.expenseRatio}</span>
                       </div>
                     ))}
                   </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="text-center py-20 bg-surface-800/50 rounded-[24px] border border-white/5">
          <Target className="w-16 h-16 text-primary-500 mx-auto mb-4 opacity-50" />
          <h3 className="text-2xl font-display mb-2">Build Your Goals First</h3>
          <p className="text-white/60 max-w-md mx-auto mb-6">Define your life goals to get a personalized AI-driven timeline to financial independence.</p>
        </div>
      )}

      {/* Goals Section */}
      <div className="mt-12">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-2xl font-bold font-display">Life Goals</h3>
          <button onClick={() => setShowGoalForm(true)} className="flex items-center gap-2 text-sm bg-surface-800 hover:bg-surface-700 hover:text-primary-400 px-4 py-2 rounded-full border border-white/10 transition-all">
            <Plus size={16} /> Add Goal
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {goals.map((goal, idx) => {
            const progress = Math.min(100, (goal.currentCorpus / goal.targetAmount) * 100);
            return (
              <motion.div key={goal._id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: idx * 0.1 }} className="glass-card p-5 group relative">
                 <div className="flex justify-between items-start mb-4">
                   <div className="w-10 h-10 rounded-full bg-surface-900 border border-white/10 flex items-center justify-center text-xl shadow-inner">
                     {goal.type === 'retirement' ? '🏖️' : goal.type === 'house' ? '🏠' : goal.type === 'education' ? '🎓' : goal.type === 'vehicle' ? '🚗' : '🎯'}
                   </div>
                   <div className="text-right">
                     <span className="text-xs font-bold px-2 py-1 rounded bg-white/5 text-white/60 uppercase tracking-wider">{goal.targetYear}</span>
                   </div>
                 </div>
                 <h4 className="font-bold text-lg mb-1 truncate">{goal.name}</h4>
                 <p className="text-2xl font-mono text-primary-400 font-bold mb-4">{formatINR(goal.targetAmount, true)}</p>
                 
                 <div className="mb-2 flex justify-between text-xs text-white/50 font-medium">
                   <span>Progress: {progress.toFixed(1)}%</span>
                   <span>{formatINR(goal.currentCorpus, true)}</span>
                 </div>
                 <div className="w-full h-1.5 bg-surface-900 rounded-full overflow-hidden">
                   <div className="h-full bg-gradient-to-r from-primary-600 to-primary-400 rounded-full" style={{ width: `${progress}%` }}></div>
                 </div>
                 
                 {goal.isCompleted && (
                   <div className="absolute inset-0 bg-surface-950/80 backdrop-blur-sm z-10 flex items-center justify-center rounded-[20px]">
                     <div className="text-center text-emerald-400">
                       <CheckCircle2 size={40} className="mx-auto mb-2" />
                       <span className="font-bold uppercase tracking-widest text-sm">Achieved</span>
                     </div>
                   </div>
                 )}
              </motion.div>
            )
          })}
        </div>
      </div>

      <AnimatePresence>
        {showGoalForm && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center bg-surface-950/80 backdrop-blur-sm p-4">
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="glass-card w-full max-w-md p-6 relative">
              <button type="button" onClick={() => setShowGoalForm(false)} className="absolute top-4 right-4 text-white/50 hover:text-white">✕</button>
              <h3 className="text-xl font-display font-bold mb-4">Add New Goal</h3>
              <form onSubmit={handleAddGoal} className="space-y-4">
                <div>
                  <label className="block text-sm text-white/60 mb-1">Goal Name</label>
                  <input type="text" name="name" required className="input-field bg-surface-950" placeholder="e.g. Dream House" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-white/60 mb-1">Amount (₹)</label>
                    <input type="number" name="targetAmount" required className="input-field bg-surface-950" placeholder="10000000" />
                  </div>
                  <div>
                    <label className="block text-sm text-white/60 mb-1">Target Year</label>
                    <input type="number" name="targetYear" required min={new Date().getFullYear()} className="input-field bg-surface-950" placeholder="2035" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-white/60 mb-1">Type</label>
                    <select name="type" className="input-field bg-surface-950">
                      <option value="retirement">Retirement</option>
                      <option value="house">House</option>
                      <option value="education">Education</option>
                      <option value="vehicle">Vehicle</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm text-white/60 mb-1">Priority</label>
                    <select name="priority" className="input-field bg-surface-950">
                      <option value="high">High</option>
                      <option value="medium">Medium</option>
                      <option value="low">Low</option>
                    </select>
                  </div>
                </div>
                <button type="submit" disabled={isSavingGoal} className="btn-primary w-full mt-6">
                  {isSavingGoal ? 'Saving...' : 'Save Goal'}
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </motion.div>
  );
};

export default FirePlanner;
