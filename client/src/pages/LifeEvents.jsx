import React, { useState } from 'react';
import { motion } from 'framer-motion';
import api from '../services/api';
import AILoader from '../components/common/AILoader';
import toast from 'react-hot-toast';
import { Target, Baby, Heart, Plane, Home, Briefcase, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { formatINR } from '../utils/formatters';

const eventTypes = [
  { id: 'baby', icon: Baby, label: 'Having a Baby' },
  { id: 'marriage', icon: Heart, label: 'Getting Married' },
  { id: 'relocation', icon: Plane, label: 'Moving Abroad' },
  { id: 'house', icon: Home, label: 'Buying a House' },
  { id: 'sabbatical', icon: Briefcase, label: 'Taking a Sabbatical' },
];

const LifeEvents = () => {
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [plan, setPlan] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const { register, handleSubmit } = useForm();

  const onSubmit = async (data) => {
    setIsLoading(true);
    try {
      const payload = {
        eventType: selectedEvent.id,
        eventData: {
          timelineMonths: Number(data.timelineMonths) || 12,
          targetAmount: Number(data.targetAmount) || null,
          eventLabel: selectedEvent.label
        }
      };
      const res = await api.post('/api/life-event/analyze', payload);
      setPlan(res.plan);
      toast.success('Life event simulation complete!');
    } catch (err) {
      console.error(err);
      toast.error(err?.message || 'Failed to simulate event. Complete your Financial Profile first.');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="h-full flex items-center justify-center">
        <AILoader messages={["Simulating life scenarios...", "Adjusting cashflows...", "Checking emergency fund impact...", "Building transition plan..."]} />
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
       <div>
        <h1 className="text-4xl font-display font-extrabold mb-2 flex items-center gap-3">
          <Target className="w-10 h-10 text-yellow-500" /> Life Event Simulator
        </h1>
        <p className="text-white/60">See how major decisions impact your financial trajectory.</p>
      </div>

      {!plan ? (
        <div className="max-w-3xl mx-auto mt-8">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
            {eventTypes.map(event => {
              const Icon = event.icon;
              const isSelected = selectedEvent?.id === event.id;
              return (
                <div
                  key={event.id}
                  onClick={() => setSelectedEvent(event)}
                  className={`glass-card p-4 flex flex-col items-center justify-center text-center cursor-pointer transition-all ${isSelected ? 'border-primary-500 bg-primary-500/10 scale-105' : 'hover:bg-surface-800'}`}
                >
                  <Icon className={`w-8 h-8 mb-2 ${isSelected ? 'text-primary-400' : 'text-white/50'}`} />
                  <span className={`text-xs font-bold ${isSelected ? 'text-white' : 'text-white/60'}`}>{event.label}</span>
                </div>
              );
            })}
          </div>

          {selectedEvent && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-8">
              <h2 className="text-2xl font-bold mb-6">Configure: {selectedEvent.label}</h2>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                 <div>
                   <label className="block text-sm mb-2 text-white/80">Timeline (Months away)</label>
                   <input type="number" {...register('timelineMonths')} className="input-field" defaultValue={12} />
                 </div>
                 {(selectedEvent.id === 'house' || selectedEvent.id === 'marriage' || selectedEvent.id === 'relocation') && (
                   <div>
                     <label className="block text-sm mb-2 text-white/80">Estimated Cost needed (₹)</label>
                     <input type="number" {...register('targetAmount')} className="input-field" placeholder="Leave blank for AI estimate" />
                   </div>
                 )}
                 <button type="submit" className="btn-primary w-full flex justify-center items-center gap-2">
                   Simulate Impact <ArrowRight size={18} />
                 </button>
              </form>
            </motion.div>
          )}
        </div>
      ) : (
        <div className="space-y-6 max-w-4xl mx-auto mt-8">
           <div className="flex justify-between items-center bg-surface-800 p-4 rounded-xl border border-white/5 mb-6">
             <h3 className="font-bold text-xl text-white">AI Simulation Results</h3>
             <button onClick={() => setPlan(null)} className="text-sm border border-white/10 px-4 py-2 rounded-lg hover:bg-surface-900">Run New Simulation</button>
           </div>

           {/* Key Number */}
           {plan.keyNumber && (
             <div className="glass-card p-8 border border-primary-500/30 text-center">
               <p className="text-sm text-white/50 uppercase tracking-wider mb-2">{plan.keyNumber.label}</p>
               <p className="text-5xl font-display font-bold text-primary-400 mb-2">{plan.keyNumber.value}</p>
               <p className="text-white/60">{plan.keyNumber.description}</p>
             </div>
           )}

           {/* Event Summary */}
           <div className="glass-card p-6">
             <h3 className="font-display font-bold text-lg mb-3">Event Summary</h3>
             <p className="text-white/80 leading-relaxed">{plan.eventSummary}</p>
           </div>

           {/* Immediate Actions */}
           {plan.immediateActions && plan.immediateActions.length > 0 && (
             <div>
               <h3 className="text-xl font-bold font-display mb-4 text-red-400">🚨 Immediate Actions</h3>
               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 {plan.immediateActions.map((action, i) => (
                   <div key={i} className="bg-surface-800 border border-red-500/20 rounded-xl p-5">
                     <div className="flex justify-between mb-2">
                       <span className="font-bold text-white">{action.action}</span>
                       <span className="text-xs bg-red-400/20 text-red-400 px-2 py-0.5 rounded-full">{action.deadline}</span>
                     </div>
                     <p className="text-sm text-white/60 mb-2">{action.detail}</p>
                     {action.amount > 0 && <p className="text-sm font-mono text-primary-400">Amount: {formatINR(action.amount)}</p>}
                   </div>
                 ))}
               </div>
             </div>
           )}

           {/* Within 30 Days */}
           {plan.within30Days && plan.within30Days.length > 0 && (
             <div>
               <h3 className="text-xl font-bold font-display mb-4 text-yellow-400">⏰ Within 30 Days</h3>
               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 {plan.within30Days.map((action, i) => (
                   <div key={i} className="bg-surface-800 border border-yellow-500/20 rounded-xl p-5">
                     <span className="font-bold text-white block mb-1">{action.action}</span>
                     <p className="text-sm text-white/60">{action.detail}</p>
                   </div>
                 ))}
               </div>
             </div>
           )}

           {/* Common Mistakes */}
           {plan.commonMistakes && plan.commonMistakes.length > 0 && (
             <div className="glass-card p-6">
               <h3 className="font-display font-bold text-lg mb-4 text-orange-400">⚠️ Common Mistakes to Avoid</h3>
               <ul className="space-y-2">
                 {plan.commonMistakes.map((m, i) => (
                   <li key={i} className="flex gap-2 text-sm text-white/70 items-start">
                     <span className="w-1.5 h-1.5 rounded-full bg-orange-400 mt-1.5 shrink-0"></span>
                     <span>{m}</span>
                   </li>
                 ))}
               </ul>
             </div>
           )}

           {/* Motivational Note */}
           {plan.motivationalNote && (
             <div className="glass-card p-6 border border-emerald-500/20 text-center">
               <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto mb-3" />
               <p className="text-white/80 italic">{plan.motivationalNote}</p>
             </div>
           )}
        </div>
      )}
    </motion.div>
  );
};

export default LifeEvents;
