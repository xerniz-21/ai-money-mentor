import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import useAuthStore from '../store/authStore';
import useFinanceStore from '../store/financeStore';
import api from '../services/api';
import AILoader from '../components/common/AILoader';
import ScoreGauge from '../components/common/ScoreGauge';
import toast from 'react-hot-toast';
import { Flame, Receipt, Activity, Target, Users, ArrowRight, Zap, Sparkles } from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuthStore();
  const { healthScore, setHealthScore } = useFinanceStore();
  const [isLoading, setIsLoading] = useState(false);
  const [noProfile, setNoProfile] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDashboardData = async () => {
      if (healthScore) return;
      setIsLoading(true);
      try {
        const res = await api.get('/api/score/health');
        setHealthScore({ ...res.scores, insights: res.insights?.insights || [] });
      } catch (err) {
        console.error('Dashboard fetch error:', err);
        if (err?.message?.includes('Profile not found') || err?.message?.includes('not found')) {
          setNoProfile(true);
        } else {
          toast.error(err?.message || 'Failed to load dashboard data');
        }
      } finally {
        setIsLoading(false);
      }
    };
    fetchDashboardData();
  }, [healthScore, setHealthScore]);

  if (isLoading) {
    return (
      <div className="h-full flex items-center justify-center">
        <AILoader messages={["Reading your financial soul...", "Consulting the markets...", "Doing the math...", "Almost ready..."]} />
      </div>
    );
  }

  if (noProfile && !healthScore) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="h-full flex items-center justify-center">
        <div className="text-center max-w-lg">
          <Sparkles className="w-20 h-20 text-primary-500 mx-auto mb-6 opacity-70" />
          <h2 className="text-3xl font-display font-bold mb-4">Welcome to AI Money Mentor!</h2>
          <p className="text-white/60 text-lg mb-8">Before we can generate your personalized AI insights, we need to understand your financial situation. Complete the quick onboarding to activate your dashboard.</p>
          <button onClick={() => navigate('/onboarding')} className="btn-primary text-lg px-10 py-4">
            Complete Financial Profile →
          </button>
        </div>
      </motion.div>
    );
  }

  const features = [
    { title: 'FIRE Planner', desc: 'Accelerate your early retirement', icon: Flame, path: '/fire', color: 'from-orange-500 to-red-500', glow: 'shadow-[0_0_20px_rgba(249,115,22,0.2)]' },
    { title: 'Tax Wizard', desc: 'Optimize regimes & find deductions', icon: Receipt, path: '/tax', color: 'from-blue-400 to-cyan-400', glow: 'shadow-[0_0_20px_rgba(56,189,248,0.2)]' },
    { title: 'Portfolio X-Ray', desc: 'Deep-dive mutual fund analysis', icon: Activity, path: '/portfolio', color: 'from-purple-500 to-pink-500', glow: 'shadow-[0_0_20px_rgba(168,85,247,0.2)]' },
    { title: 'Life Events', desc: 'Navigate major financial changes', icon: Target, path: '/life-events', color: 'from-yellow-400 to-amber-500', glow: 'shadow-[0_0_20px_rgba(250,204,21,0.2)]' },
    { title: 'Couples Planner', desc: 'Joint wealth optimization', icon: Users, path: '/couples', color: 'from-pink-400 to-rose-500', glow: 'shadow-[0_0_20px_rgba(244,114,182,0.2)]' },
  ];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
      <div>
        <h1 className="text-4xl font-display font-extrabold mb-2">Good morning, {user?.name?.split(' ')[0] || 'User'} 👋</h1>
        <p className="text-white/60 font-medium tracking-wide">Your financial command center</p>
      </div>

      {healthScore && (
        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
          className="relative overflow-hidden rounded-[24px] p-8 border border-white/10 bg-surface-800 shadow-[0_0_40px_rgba(245,197,24,0.05)] group">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-primary-500/5 to-accent/5 opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="flex-1 space-y-4">
              <h2 className="text-2xl font-bold font-display flex items-center gap-2">
                <Zap className="text-primary-400" /> Overall Financial Health
              </h2>
              <p className="text-lg text-white/80 leading-relaxed max-w-2xl">
                {healthScore.insights && healthScore.insights.length > 0
                  ? "We've identified key areas to strengthen your portfolio. Let's tackle them today."
                  : "Your wealth is growing steadily. Let's find more ways to optimize."}
              </p>
            </div>
            <div className="shrink-0 scale-110">
              <ScoreGauge score={healthScore.overall} size={150} grade={healthScore.grade || (healthScore.overall >= 80 ? 'A' : healthScore.overall >= 60 ? 'B' : 'C')} />
            </div>
          </div>
        </motion.div>
      )}

      {healthScore && (
        <div>
          <h3 className="text-xl font-bold font-display mb-6">Dimension Breakdown</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {[
              { label: 'Emergency', score: healthScore.emergency },
              { label: 'Insurance', score: healthScore.insurance },
              { label: 'Investment', score: healthScore.investment },
              { label: 'Debt', score: healthScore.debt },
              { label: 'Tax', score: healthScore.tax },
              { label: 'Retirement', score: healthScore.retirement },
            ].map((dim, i) => (
              <motion.div key={dim.label} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.05 }}
                className="glass-card p-4 flex flex-col items-center justify-center hover:-translate-y-1"
                title={`${dim.label} score: ${dim.score}/100`}>
                <ScoreGauge score={dim.score} size={80} />
                <span className="mt-3 text-xs font-semibold text-white/60 tracking-wider uppercase">{dim.label}</span>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {healthScore?.insights && healthScore.insights.length > 0 && (
        <div>
          <h3 className="text-xl font-bold font-display mb-6">AI Priority Actions</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {healthScore.insights.map((insight, idx) => {
              const action = insight.actions?.[0];
              if (!action) return null;
              const urgencyColor = action.urgency === 'high' ? 'text-red-400 bg-red-400/10 border-red-400/20'
                : action.urgency === 'medium' ? 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20'
                : 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20';
              return (
                <motion.div key={idx} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 + idx * 0.1 }}
                  className="glass-card p-6 flex flex-col h-full hover:border-primary-500/50 relative overflow-hidden group">
                  <div className="flex justify-between items-start mb-4">
                    <span className="text-xs font-bold text-white/40 uppercase tracking-wider">{insight.dimension}</span>
                    <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border ${urgencyColor}`}>{action.urgency} Priority</span>
                  </div>
                  <h4 className="font-display font-bold text-white mb-2 leading-tight">{action.title}</h4>
                  <p className="text-sm text-white/60 flex-1 mb-4">{action.detail}</p>
                  <div className="mt-auto pt-4 border-t border-white/5">
                    <p className="text-xs font-medium text-primary-300">Expected Benefit:</p>
                    <p className="text-sm font-semibold">{action.estimatedBenefit}</p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}

      <div>
        <h3 className="text-xl font-bold font-display mb-6 mt-10">Financial Toolkit</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          {features.map((f, i) => (
            <motion.div key={f.title} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.5 + i * 0.05 }}
              onClick={() => navigate(f.path)}
              className="glass-card p-5 cursor-pointer flex flex-col items-start gap-4 hover:shadow-lg group">
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${f.color} flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform`}>
                <f.icon className="w-6 h-6" />
              </div>
              <div className="w-full relative">
                <h4 className="font-bold text-white mb-1 flex items-center justify-between">
                  {f.title}
                  <ArrowRight className="w-4 h-4 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all text-primary-400" />
                </h4>
                <p className="text-xs text-white/60 leading-relaxed">{f.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );
};

export default Dashboard;
