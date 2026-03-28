import { create } from 'zustand';

const useFinanceStore = create((set) => ({
  profile: null,
  healthScore: null,
  fireRoadmap: null,
  taxAnalysis: null,
  portfolio: null,
  portfolioAnalysis: null,
  lifeEventPlan: null,
  couplesPlan: null,
  isLoading: false,
  error: null,
  
  setProfile: (profile) => set({ profile }),
  setHealthScore: (healthScore) => set({ healthScore }),
  setFireRoadmap: (fireRoadmap) => set({ fireRoadmap }),
  setTaxAnalysis: (taxAnalysis) => set({ taxAnalysis }),
  setPortfolio: (portfolio) => set({ portfolio }),
  setPortfolioAnalysis: (portfolioAnalysis) => set({ portfolioAnalysis }),
  setLifeEventPlan: (lifeEventPlan) => set({ lifeEventPlan }),
  setCouplesPlan: (couplesPlan) => set({ couplesPlan }),
  
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
  
  clearAll: () => set({
    profile: null,
    healthScore: null,
    fireRoadmap: null,
    taxAnalysis: null,
    portfolio: null,
    portfolioAnalysis: null,
    lifeEventPlan: null,
    couplesPlan: null,
    error: null
  })
}));

export default useFinanceStore;
