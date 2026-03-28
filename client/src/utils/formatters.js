export const formatINR = (amount, compact = false) => {
  if (!amount) return '₹0';
  
  if (compact) {
    const num = parseFloat(amount);
    if (num >= 10000000) return `₹${(num / 10000000).toFixed(2)}Cr`;
    if (num >= 100000) return `₹${(num / 100000).toFixed(2)}L`;
    if (num >= 1000) return `₹${(num / 1000).toFixed(1)}k`;
  }
  
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(amount);
};

export const getScoreColor = (score) => {
  if (score >= 80) return '#34d399'; // emerald-400
  if (score >= 60) return '#facc15'; // yellow-400
  if (score >= 40) return '#fb923c'; // orange-400
  return '#f87171'; // red-400
};

export const getScoreBgColor = (score) => {
  if (score >= 80) return 'text-emerald-400';
  if (score >= 60) return 'text-yellow-400';
  if (score >= 40) return 'text-orange-400';
  return 'text-red-400';
};
