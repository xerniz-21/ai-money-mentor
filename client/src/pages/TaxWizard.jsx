import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDropzone } from 'react-dropzone';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import useFinanceStore from '../store/financeStore';
import api from '../services/api';
import AILoader from '../components/common/AILoader';
import { formatINR } from '../utils/formatters';
import { FileDown, UploadCloud, Calculator, ArrowRight, Lightbulb, CheckCircle2 } from 'lucide-react';

const TaxWizard = () => {
  const [activeTab, setActiveTab] = useState('auto'); // auto (form16) | manual
  const [isLoading, setIsLoading] = useState(false);
  const { taxAnalysis, setTaxAnalysis } = useFinanceStore();

  const { getRootProps, getInputProps, isDragActive, acceptedFiles } = useDropzone({
    accept: { 'application/pdf': ['.pdf'] },
    maxFiles: 1
  });

  const { register, handleSubmit } = useForm();

  const handleFileUpload = async () => {
    if (acceptedFiles.length === 0) return;
    setIsLoading(true);
    const formData = new FormData();
    formData.append('file', acceptedFiles[0]);

    try {
      const res = await api.post('/api/tax/form16', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setTaxAnalysis(res.analysis);
      toast.success('Form 16 analyzed successfully');
    } catch (err) {
      toast.error(err.message || 'Error parsing Form 16');
    } finally {
      setIsLoading(false);
    }
  };

  const onManualSubmit = async (data) => {
    setIsLoading(true);
    try {
      // transform inputs to numbers
      const numericData = Object.keys(data).reduce((acc, key) => {
        acc[key] = Number(data[key]) || 0;
        return acc;
      }, {});
      
      const res = await api.post('/api/tax/manual', numericData);
      setTaxAnalysis(res.analysis);
      toast.success('Tax analyzed successfully');
    } catch (err) {
      toast.error(err.message || 'Error analyzing tax data');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="h-full flex items-center justify-center">
        <AILoader messages={["Reading tax documents...", "Calculating specific deductions...", "Comparing old vs new regime...", "Finding missed savings..."]} />
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
      <div>
        <h1 className="text-4xl font-display font-extrabold mb-2 flex items-center gap-3">
          <Calculator className="w-10 h-10 text-cyan-400" /> Tax Wizard
        </h1>
        <p className="text-white/60">AI-powered deduction finder & regime optimization (FY 25-26).</p>
      </div>

      {!taxAnalysis ? (
        <div className="max-w-4xl mx-auto mt-12">
          {/* Tabs */}
          <div className="flex p-1 bg-surface-900 rounded-full w-full max-w-sm mx-auto mb-8 border border-white/10">
            <button 
              onClick={() => setActiveTab('auto')}
              className={`flex-1 py-2 text-sm font-medium rounded-full transition-all ${activeTab === 'auto' ? 'bg-primary-500 text-surface-950 shadow-md' : 'text-white/60 hover:text-white'}`}
            >
              Upload Form 16
            </button>
            <button 
              onClick={() => setActiveTab('manual')}
              className={`flex-1 py-2 text-sm font-medium rounded-full transition-all ${activeTab === 'manual' ? 'bg-primary-500 text-surface-950 shadow-md' : 'text-white/60 hover:text-white'}`}
            >
              Enter Manually
            </button>
          </div>

          <div className="glass-card p-8 min-h-[400px]">
            {activeTab === 'auto' ? (
              <div className="flex flex-col items-center justify-center h-[300px]">
                <div 
                  {...getRootProps()} 
                  className={`w-full max-w-2xl border-2 border-dashed rounded-2xl h-64 flex flex-col items-center justify-center p-8 cursor-pointer transition-colors ${isDragActive ? 'border-primary-500 bg-primary-500/5' : 'border-white/20 hover:border-primary-400 bg-surface-900/50'}`}
                >
                  <input {...getInputProps()} />
                  <UploadCloud className={`w-16 h-16 mb-4 ${isDragActive ? 'text-primary-400' : 'text-white/20'}`} />
                  {acceptedFiles.length > 0 ? (
                    <div className="text-center">
                      <p className="text-primary-400 font-medium text-lg mb-1">{acceptedFiles[0].name}</p>
                      <p className="text-white/40 text-sm">{(acceptedFiles[0].size / 1024 / 1024).toFixed(2)} MB</p>
                    </div>
                  ) : (
                    <div className="text-center">
                      <p className="font-medium text-lg text-white mb-2">Drop your Form 16 PDF here</p>
                      <p className="text-white/50 text-sm">or click to browse your files</p>
                    </div>
                  )}
                </div>
                
                {acceptedFiles.length > 0 && (
                  <button onClick={handleFileUpload} className="btn-primary mt-8 flex items-center gap-2 px-8">
                    Analyze My Form 16 <ArrowRight size={18} />
                  </button>
                )}
              </div>
            ) : (
              <form onSubmit={handleSubmit(onManualSubmit)} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  <div><label className="block text-sm mb-2 text-white/80">Basic Salary (Annual)</label><input type="number" {...register("basicSalary")} className="input-field" /></div>
                  <div><label className="block text-sm mb-2 text-white/80">HRA Received (Annual)</label><input type="number" {...register("hraReceived")} className="input-field" /></div>
                  <div><label className="block text-sm mb-2 text-white/80">Other Allowances</label><input type="number" {...register("otherAllowances")} className="input-field" /></div>
                  <div><label className="block text-sm mb-2 text-white/80">Rent Paid (Annual)</label><input type="number" {...register("rentPaid")} className="input-field" /></div>
                  <div><label className="block text-sm mb-2 text-white/80">80C Investments</label><input type="number" {...register("section80c")} className="input-field" /></div>
                  <div><label className="block text-sm mb-2 text-white/80">Sec 80D (Health Ins)</label><input type="number" {...register("section80d")} className="input-field" /></div>
                  <div><label className="block text-sm mb-2 text-white/80">Home Loan Interest</label><input type="number" {...register("homeLoanInterest")} className="input-field" /></div>
                </div>
                <div className="flex justify-center mt-8 pt-4">
                   <button type="submit" className="btn-primary flex items-center gap-2 px-8">
                      Analyze My Tax <ArrowRight size={18} />
                   </button>
                </div>
              </form>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Recommendation Banner */}
          <div className="rounded-[24px] bg-gradient-to-r from-surface-800 to-surface-900 border border-primary-500/30 p-8 flex items-center justify-between shadow-[0_0_30px_rgba(245,197,24,0.15)] relative overflow-hidden">
            <div className="absolute left-0 top-0 w-2 h-full bg-primary-500"></div>
            <div>
              <p className="text-white/70 font-medium mb-1 uppercase tracking-wider text-sm flex items-center gap-2">
                 <CheckCircle2 className="text-emerald-400 w-4 h-4" /> Recommended Regime: <span className="text-white font-bold">{taxAnalysis.recommendation.betterRegime.toUpperCase()}</span>
              </p>
              <h2 className="text-3xl font-display font-medium text-white mb-2">
                You save <span className="font-bold text-primary-400">{formatINR(taxAnalysis.recommendation.annualSaving)}</span> annually
              </h2>
              <p className="text-sm text-white/60 max-w-xl">{taxAnalysis.recommendation.reasoning}</p>
            </div>
            <button onClick={() => setTaxAnalysis(null)} className="shrink-0 font-medium text-sm text-white/40 hover:text-white px-4 py-2 border border-white/10 rounded-full hover:bg-surface-800 transition-colors">Start Over</button>
          </div>

          {/* Regime Comparison Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {['old', 'new'].map(regime => {
              const data = taxAnalysis[`${regime}Regime`];
              const isRecommended = taxAnalysis.recommendation.betterRegime === regime;
              return (
                <div key={regime} className={`glass-card p-8 flex flex-col ${isRecommended ? 'border-primary-500/50 shadow-[0_0_20px_rgba(245,197,24,0.1)]' : 'opacity-80'}`}>
                   <div className="flex justify-between items-center mb-6 pb-4 border-b border-white/5">
                     <h3 className="text-xl font-bold font-display uppercase">{regime} Regime</h3>
                     {isRecommended && <span className="bg-primary-500 text-surface-950 text-xs font-bold px-3 py-1 rounded-full uppercase">Winner</span>}
                   </div>
                   
                   <div className="space-y-4 flex-1">
                     <div className="flex justify-between"><span className="text-white/60">Taxable Income</span><span className="font-mono">{formatINR(data.taxableIncome)}</span></div>
                     <div className="flex justify-between"><span className="text-white/60">Total Deductions</span><span className="font-mono text-emerald-400">{formatINR(data.totalDeductions)}</span></div>
                     
                     <div className="mt-4 pt-4 border-t border-white/5 block">
                       <div className="flex justify-between items-end">
                         <span className="text-white font-medium text-lg">Total Tax</span>
                         <span className={`text-3xl font-mono font-bold ${isRecommended ? 'text-primary-400' : 'text-white'}`}>
                           {formatINR(data.totalTax)}
                         </span>
                       </div>
                       <p className="text-right text-xs text-white/40 mt-1">Effective Rate: {data.effectiveRate}%</p>
                     </div>
                   </div>
                </div>
              );
            })}
          </div>

          {/* Missed Deductions */}
          {taxAnalysis.missedDeductions && taxAnalysis.missedDeductions.length > 0 && (
            <div>
              <h3 className="text-xl font-bold font-display mb-4 flex items-center gap-2"><Lightbulb className="text-yellow-400" /> Missed Tax Savings</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {taxAnalysis.missedDeductions.map((item, idx) => (
                  <div key={idx} className="bg-surface-800 border border-yellow-400/20 rounded-xl p-5">
                    <div className="flex justify-between items-start mb-2">
                       <span className="text-xs font-bold px-2 py-0.5 rounded border border-white/10 text-white/60">{item.section}</span>
                       <span className="text-sm font-bold text-yellow-400">Save {formatINR(item.taxSaving)}</span>
                    </div>
                    <p className="font-bold text-lg mb-1">{item.item}</p>
                    <p className="text-xs text-white/50 leading-relaxed">{item.howToClaimNow}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </motion.div>
  );
};

export default TaxWizard;
