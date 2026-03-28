import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm, useFieldArray } from 'react-hook-form';
import toast from 'react-hot-toast';
import api from '../services/api';
import useAuthStore from '../store/authStore';
import { Check, ChevronRight, ChevronLeft, Plus, Trash2 } from 'lucide-react';

const steps = [
  "Personal Info",
  "Income & Expenses",
  "Assets & Liabilities",
  "Insurance",
  "Tax & Investments"
];

const Onboarding = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const { updateUser } = useAuthStore();

  const { register, control, handleSubmit, watch, formState: { errors } } = useForm({
    defaultValues: {
      age: 30,
      city: 'Mumbai',
      dependents: 0,
      maritalStatus: 'single',
      employmentType: 'salaried',
      riskTolerance: 'moderate',
      taxRegime: 'new',
      existingSips: []
    }
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "existingSips"
  });

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    try {
      // Clean up number fields
      const processedData = {
        ...data,
        age: Number(data.age) || 0,
        dependents: Number(data.dependents) || 0,
        monthlyIncome: Number(data.monthlyIncome) || 0,
        annualBonus: Number(data.annualBonus) || 0,
        otherIncome: Number(data.otherIncome) || 0,
        monthlyExpenses: Number(data.monthlyExpenses) || 0,
        monthlyEmi: Number(data.monthlyEmi) || 0,
        rentPaid: Number(data.rentPaid) || 0,
        emergencyFund: Number(data.emergencyFund) || 0,
        savingsBalance: Number(data.savingsBalance) || 0,
        existingCorpus: Number(data.existingCorpus) || 0,
        propertyValue: Number(data.propertyValue) || 0,
        homeLoanOutstanding: Number(data.homeLoanOutstanding) || 0,
        carLoanOutstanding: Number(data.carLoanOutstanding) || 0,
        creditCardDebt: Number(data.creditCardDebt) || 0,
        otherDebt: Number(data.otherDebt) || 0,
        termInsuranceCover: Number(data.termInsuranceCover) || 0,
        termInsurancePremium: Number(data.termInsurancePremium) || 0,
        healthInsuranceCover: Number(data.healthInsuranceCover) || 0,
        healthInsurancePremium: Number(data.healthInsurancePremium) || 0,
        investmentHorizon: Number(data.investmentHorizon) || 0,
        section80cInvestments: Number(data.section80cInvestments) || 0,
        npsContribution: Number(data.npsContribution) || 0,
        homeLoanInterest: Number(data.homeLoanInterest) || 0,
        existingSips: data.existingSips.map(sip => ({
          ...sip,
          monthlyAmount: Number(sip.monthlyAmount) || 0
        }))
      };

      await api.post('/api/score/profile', processedData);
      updateUser({ isProfileComplete: true });
      toast.success('Profile completed successfully!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.message || 'Failed to save profile');
    } finally {
      setIsSubmitting(false);
    }
  };

  const nextStep = () => setCurrentStep(prev => Math.min(prev + 1, steps.length - 1));
  const prevStep = () => setCurrentStep(prev => Math.max(prev - 1, 0));

  const contentVariants = {
    hidden: { opacity: 0, x: 50 },
    visible: { opacity: 1, x: 0, transition: { duration: 0.5, ease: 'easeOut' } },
    exit: { opacity: 0, x: -50, transition: { duration: 0.3 } }
  };

  return (
    <div className="min-h-screen bg-surface-950 text-white flex flex-col py-10 px-4 items-center">
      <div className="w-full max-w-4xl">
        <div className="text-center mb-10">
          <h1 className="font-display text-4xl font-bold mb-2">Build Your Financial Profile</h1>
          <p className="text-white/60">Let AI analyze your status and build your custom roadmap.</p>
        </div>

        {/* Stepper */}
        <div className="flex justify-between items-center mb-12 relative w-full px-4">
          <div className="absolute left-0 right-0 top-1/2 h-1 bg-surface-800 -z-10 translate-y-[-50%]"></div>
          <motion.div 
            className="absolute left-0 top-1/2 h-1 bg-primary-500 -z-10 translate-y-[-50%]"
            initial={{ width: '0%' }}
            animate={{ width: `${(currentStep / (steps.length - 1)) * 100}%` }}
            transition={{ duration: 0.5, ease: "easeInOut" }}
          ></motion.div>
          
          {steps.map((step, idx) => {
            const isCompleted = currentStep > idx;
            const isCurrent = currentStep === idx;
            return (
              <div key={idx} className="flex flex-col items-center">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all duration-300 ${isCompleted ? 'bg-primary-500 text-surface-950 shadow-[0_0_15px_rgba(245,197,24,0.4)]' : isCurrent ? 'glass-card border-primary-500 text-primary-400 shadow-[0_0_15px_rgba(245,197,24,0.2)]' : 'bg-surface-900 border border-white/10 text-white/40'}`}>
                  {isCompleted ? <Check size={20} /> : (idx + 1)}
                </div>
                <span className={`text-xs mt-2 font-medium hidden md:block ${isCurrent || isCompleted ? 'text-white' : 'text-white/40'}`}>
                  {step}
                </span>
              </div>
            );
          })}
        </div>

        {/* Form Content */}
        <div className="glass-card p-6 md:p-10 min-h-[500px] relative overflow-hidden">
          <form id="onboarding-form" onSubmit={handleSubmit(onSubmit)}>
            <AnimatePresence mode="wait">
              {currentStep === 0 && (
                <motion.div key="step0" variants={contentVariants} initial="hidden" animate="visible" exit="exit" className="space-y-6">
                  <h3 className="text-2xl font-display font-semibold mb-6 flex items-center gap-3"><span className="text-primary-400">01</span> Personal Info</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm mb-2 text-white/80">Age: {watch('age')} <span className="text-white/40">(18-65)</span></label>
                      <input type="range" min="18" max="65" {...register("age")} className="w-full accent-primary-500" />
                    </div>
                    <div>
                      <label className="block text-sm mb-2 text-white/80">City</label>
                      <select {...register("city")} className="input-field appearance-none">
                        <option value="Mumbai">Mumbai</option>
                        <option value="Delhi">Delhi</option>
                        <option value="Bangalore">Bangalore</option>
                        <option value="Hyderabad">Hyderabad</option>
                        <option value="Chennai">Chennai</option>
                        <option value="Pune">Pune</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm mb-2 text-white/80">Dependents</label>
                      <input type="number" min="0" {...register("dependents")} className="input-field" placeholder="0" />
                    </div>
                    <div>
                      <label className="block text-sm mb-2 text-white/80">Marital Status</label>
                      <select {...register("maritalStatus")} className="input-field appearance-none">
                        <option value="single">Single</option>
                        <option value="married">Married</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm mb-2 text-white/80">Employment Type</label>
                      <select {...register("employmentType")} className="input-field appearance-none">
                        <option value="salaried">Salaried</option>
                        <option value="self-employed">Self Employed</option>
                        <option value="business">Business</option>
                      </select>
                    </div>
                  </div>
                </motion.div>
              )}

              {currentStep === 1 && (
                <motion.div key="step1" variants={contentVariants} initial="hidden" animate="visible" exit="exit" className="space-y-6">
                  <h3 className="text-2xl font-display font-semibold mb-6 flex items-center gap-3"><span className="text-primary-400">02</span> Income & Expenses</h3>
                  <p className="text-sm text-white/50 mb-4">Provide accurate values in Indian Rupees (₹).</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div><label className="block text-sm mb-2 text-white/80">Monthly Income (Take-home)</label><input type="number" {...register("monthlyIncome")} className="input-field" required /></div>
                    <div><label className="block text-sm mb-2 text-white/80">Annual Bonus</label><input type="number" {...register("annualBonus")} className="input-field" /></div>
                    <div><label className="block text-sm mb-2 text-white/80">Other Monthly Income</label><input type="number" {...register("otherIncome")} className="input-field" /></div>
                    
                    <div className="col-span-1 md:col-span-2 my-2 border-t border-white/10"></div>
                    
                    <div><label className="block text-sm mb-2 text-white/80">Monthly Living Expenses</label><input type="number" {...register("monthlyExpenses")} className="input-field" required /></div>
                    <div><label className="block text-sm mb-2 text-white/80">Total Monthly EMIs</label><input type="number" {...register("monthlyEmi")} className="input-field" /></div>
                    <div><label className="block text-sm mb-2 text-white/80">Rent Paid (Monthly)</label><input type="number" {...register("rentPaid")} className="input-field" /></div>
                  </div>
                </motion.div>
              )}

              {currentStep === 2 && (
                <motion.div key="step2" variants={contentVariants} initial="hidden" animate="visible" exit="exit" className="space-y-6">
                  <h3 className="text-2xl font-display font-semibold mb-6 flex items-center gap-3"><span className="text-primary-400">03</span> Assets & Liabilities</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="col-span-1 md:col-span-2"><h4 className="text-sm font-bold text-accent-light uppercase tracking-wider mb-2">Assets</h4></div>
                    <div><label className="block text-sm mb-2 text-white/80">Emergency Fund (Cash/FD)</label><input type="number" {...register("emergencyFund")} className="input-field" /></div>
                    <div><label className="block text-sm mb-2 text-white/80">Bank Savings Balance</label><input type="number" {...register("savingsBalance")} className="input-field" /></div>
                    <div><label className="block text-sm mb-2 text-white/80">Existing Investment Corpus</label><input type="number" {...register("existingCorpus")} className="input-field" /></div>
                    <div><label className="block text-sm mb-2 text-white/80">Property Value (if owned)</label><input type="number" {...register("propertyValue")} className="input-field" /></div>
                    
                    <div className="col-span-1 md:col-span-2 my-2 border-t border-white/10"><h4 className="text-sm font-bold text-red-400 uppercase tracking-wider mt-4">Liabilities</h4></div>
                    
                    <div><label className="block text-sm mb-2 text-white/80">Home Loan Outstanding</label><input type="number" {...register("homeLoanOutstanding")} className="input-field" /></div>
                    <div><label className="block text-sm mb-2 text-white/80">Car Loan Outstanding</label><input type="number" {...register("carLoanOutstanding")} className="input-field" /></div>
                    <div><label className="block text-sm mb-2 text-white/80">Credit Card Debt</label><input type="number" {...register("creditCardDebt")} className="input-field" /></div>
                    <div><label className="block text-sm mb-2 text-white/80">Other Debt</label><input type="number" {...register("otherDebt")} className="input-field" /></div>
                  </div>
                </motion.div>
              )}

              {currentStep === 3 && (
                <motion.div key="step3" variants={contentVariants} initial="hidden" animate="visible" exit="exit" className="space-y-6">
                  <h3 className="text-2xl font-display font-semibold mb-6 flex items-center gap-3"><span className="text-primary-400">04</span> Insurance & Risk</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                    <div><label className="block text-sm mb-2 text-white/80">Term Insurance Cover (Sum Assured)</label><input type="number" {...register("termInsuranceCover")} className="input-field" /></div>
                    <div><label className="block text-sm mb-2 text-white/80">Annual Premium (Term)</label><input type="number" {...register("termInsurancePremium")} className="input-field" /></div>
                    <div><label className="block text-sm mb-2 text-white/80">Health Insurance Cover (Sum Assured)</label><input type="number" {...register("healthInsuranceCover")} className="input-field" /></div>
                    <div><label className="block text-sm mb-2 text-white/80">Annual Premium (Health)</label><input type="number" {...register("healthInsurancePremium")} className="input-field" /></div>
                    <div><label className="block text-sm mb-2 text-white/80">Investment Horizon (Years)</label><input type="number" {...register("investmentHorizon")} className="input-field" /></div>
                  </div>

                  <h4 className="block text-sm font-medium text-white/80 mb-3">Risk Tolerance</h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {[
                      { val: 'conservative', title: 'Conservative', desc: 'Preserve capital, low returns' },
                      { val: 'moderate', title: 'Moderate', desc: 'Balance of growth and safety' },
                      { val: 'aggressive', title: 'Aggressive', desc: 'Maximize growth, high risk' }
                    ].map(r => (
                      <label key={r.val} className={`relative flex flex-col p-4 rounded-xl cursor-pointer border transition-all ${watch('riskTolerance') === r.val ? 'border-primary-500 bg-primary-500/10 shadow-[0_0_15px_rgba(245,197,24,0.1)]' : 'border-white/10 bg-surface-900 hover:border-white/30'}`}>
                        <input type="radio" value={r.val} {...register('riskTolerance')} className="sr-only" />
                        <span className="font-semibold text-lg text-white mb-1">{r.title}</span>
                        <span className="text-xs text-white/50">{r.desc}</span>
                        {watch('riskTolerance') === r.val && <div className="absolute top-4 right-4 text-primary-500"><Check size={16} /></div>}
                      </label>
                    ))}
                  </div>
                </motion.div>
              )}

              {currentStep === 4 && (
                <motion.div key="step4" variants={contentVariants} initial="hidden" animate="visible" exit="exit" className="space-y-6">
                  <h3 className="text-2xl font-display font-semibold mb-6 flex items-center gap-3"><span className="text-primary-400">05</span> Tax & Existing Investments</h3>
                  
                  <h4 className="block text-sm font-medium text-white/80 mb-3">Preferred Tax Regime</h4>
                  <div className="flex gap-4 mb-6">
                    {['old', 'new', 'unknown'].map(r => (
                       <label key={r} className={`flex-1 text-center py-2 px-4 rounded-lg cursor-pointer border ${watch('taxRegime') === r ? 'border-primary-500 bg-primary-500/10 text-primary-400' : 'border-white/10 bg-surface-900 text-white/60 hover:border-white/30'}`}>
                         <input type="radio" value={r} {...register('taxRegime')} className="sr-only" />
                         {r.charAt(0).toUpperCase() + r.slice(1)} Regime
                       </label>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                    <div><label className="block text-sm mb-2 text-white/80">Sec 80C Investments (Annual)</label><input type="number" {...register("section80cInvestments")} className="input-field" placeholder="e.g. 150000" /></div>
                    <div><label className="block text-sm mb-2 text-white/80">NPS Contribution (Annual)</label><input type="number" {...register("npsContribution")} className="input-field" /></div>
                    <div><label className="block text-sm mb-2 text-white/80">Home Loan Interest Paid</label><input type="number" {...register("homeLoanInterest")} className="input-field" /></div>
                  </div>

                  <div>
                    <div className="flex justify-between items-center mb-4">
                      <h4 className="block text-sm font-medium text-white/80">Existing SIPs</h4>
                      <button type="button" onClick={() => append({ fundName: '', monthlyAmount: '', category: '' })} className="flex items-center gap-1 text-sm text-primary-400 hover:text-primary-300">
                        <Plus size={16} /> Add SIP
                      </button>
                    </div>
                    {fields.map((field, index) => (
                      <div key={field.id} className="flex gap-4 items-end mb-4 bg-surface-900 p-4 rounded-xl border border-white/5">
                        <div className="flex-1"><label className="block text-xs text-white/50 mb-1">Fund Name</label><input {...register(`existingSips.${index}.fundName`)} className="input-field py-2 text-sm" placeholder="e.g. Parag Parikh Flexi" /></div>
                        <div className="w-1/4"><label className="block text-xs text-white/50 mb-1">Amount (₹)</label><input type="number" {...register(`existingSips.${index}.monthlyAmount`)} className="input-field py-2 text-sm" /></div>
                        <div className="w-1/4"><label className="block text-xs text-white/50 mb-1">Category</label><input {...register(`existingSips.${index}.category`)} className="input-field py-2 text-sm" placeholder="Flexi Cap" /></div>
                        <button type="button" onClick={() => remove(index)} className="p-2 mb-1 text-white/30 hover:text-red-400 transition-colors"><Trash2 size={20}/></button>
                      </div>
                    ))}
                    {fields.length === 0 && <div className="text-center py-4 bg-surface-900/50 rounded-xl border border-white/5 text-white/40 text-sm">No existing SIPs added.</div>}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </form>
        </div>

        {/* Navigation Controls */}
        <div className="flex justify-between mt-8">
          <button 
            type="button" 
            onClick={prevStep} 
            disabled={currentStep === 0}
            className={`px-6 py-3 rounded-full flex items-center gap-2 font-medium transition-colors ${currentStep === 0 ? 'text-white/20 cursor-not-allowed' : 'text-white/70 hover:bg-surface-800 hover:text-white'}`}
          >
            <ChevronLeft size={20} /> Back
          </button>

          {currentStep < steps.length - 1 ? (
            <button 
              type="button" 
              onClick={nextStep}
              className="bg-surface-800 border border-white/10 hover:border-primary-500 text-white px-8 py-3 rounded-full flex items-center gap-2 font-medium transition-all hover:text-primary-400 hover:shadow-[0_0_15px_rgba(245,197,24,0.15)]"
            >
              Continue <ChevronRight size={20} />
            </button>
          ) : (
            <button 
              type="submit" 
              form="onboarding-form"
              disabled={isSubmitting}
              className="btn-primary w-48 flex justify-center items-center"
            >
              {isSubmitting ? (
                <svg className="animate-spin h-5 w-5 text-surface-900" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              ) : 'Analyze Profile'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default Onboarding;
