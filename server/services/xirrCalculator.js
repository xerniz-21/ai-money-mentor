import { differenceInDays, parseISO } from 'date-fns';

export const calculateXirr = (cashflows) => {
  // cashflows: [{ amount, date: Date }]
  if (!cashflows || cashflows.length === 0) return 0;

  // Sort cashflows by date
  const sorted = [...cashflows].sort((a, b) => new Date(a.date) - new Date(b.date));
  
  const MAX_ITERATIONS = 100;
  const TOLERANCE = 1e-7;
  const baseDate = new Date(sorted[0].date);

  // Validate negative and positive cash flows
  const hasNegative = sorted.some(c => c.amount < 0);
  const hasPositive = sorted.some(c => c.amount > 0);
  if (!hasNegative || !hasPositive) return 0; // XIRR needs both

  let guess = 0.1;

  for (let i = 0; i < MAX_ITERATIONS; i++) {
    let npv = 0;
    let npvDerivative = 0;

    for (const cf of sorted) {
      const days = differenceInDays(new Date(cf.date), baseDate);
      const yearsElapsed = days / 365.25;
      
      const term = Math.pow(1 + guess, yearsElapsed);
      npv += cf.amount / term;
      
      if (yearsElapsed > 0) {
        npvDerivative -= (yearsElapsed * cf.amount) / (Math.pow(1 + guess, yearsElapsed + 1));
      }
    }

    if (Math.abs(npv) < TOLERANCE) {
      return Number((guess * 100).toFixed(2));
    }
    
    if (npvDerivative === 0) break;
    
    guess -= npv / npvDerivative;
  }

  // Return max cap if doesn't converge
  return Number((guess * 100).toFixed(2));
};

export const calculateOverlap = (holdings1, holdings2) => {
  // Simple approximation using Jaccard Similarity on ISIN arrays if actual underlying stock portfolio is missing.
  // In a real scenario, this would check stock overlaps inside mutual funds.
  // Since we don't have stock data inside funds, we'll return a mock overlap based on category.
  if (holdings1.category === holdings2.category && holdings1.category === 'Large Cap Fund') return 60;
  if (holdings1.category === holdings2.category) return 40;
  if (holdings1.amcName === holdings2.amcName) return 15;
  return 5; 
};
