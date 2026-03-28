export const calculateHealthScores = (profile) => {
  const annualIncome = (profile.monthlyIncome * 12) + (profile.annualBonus || 0) + ((profile.otherIncome || 0) * 12);
  const annualExpenses = (profile.monthlyExpenses * 12) + (profile.monthlyEmi * 12) + (profile.rentPaid * 12);

  // Emergency score
  const emergencyFundTarget = profile.monthlyExpenses * 6;
  let emergencyScore = 0;
  if (emergencyFundTarget > 0) {
    emergencyScore = Math.min(100, (profile.emergencyFund / emergencyFundTarget) * 100);
  } else {
    emergencyScore = 100;
  }

  // Insurance score
  const termCoverRatio = (profile.termInsuranceCover || 0) / (annualIncome * 10 || 1);
  const termRatioClamp = Math.min(termCoverRatio, 1);
  const hasHealth = (profile.healthInsuranceCover || 0) >= 500000 ? 1 : 0;
  const insuranceScore = ((termRatioClamp * 0.6) + (hasHealth * 0.4)) * 100;

  // Investment score
  const savingsRate = annualIncome > 0 ? (annualIncome - annualExpenses) / annualIncome : 0;
  const hasSips = profile.existingSips && profile.existingSips.length > 0 ? 1 : 0;
  const hasCorpus = Math.min(1, (profile.existingCorpus || 0) / ((annualIncome * 0.5) || 1));
  const investmentScore = (savingsRate * 0.4 + hasSips * 0.3 + hasCorpus * 0.3) * 100;

  // Debt score
  const emiToIncomeRatio = profile.monthlyIncome > 0 ? profile.monthlyEmi / profile.monthlyIncome : 0;
  let debtScore = 100 - (emiToIncomeRatio * 200) - ((profile.creditCardDebt || 0) > 0 ? 20 : 0);
  debtScore = Math.max(0, Math.min(100, debtScore));

  // Tax score
  const totalPossible = 150000 + 25000 + 50000;
  const actualClaimed = Math.min(profile.section80cInvestments || 0, 150000) +
                        Math.min(profile.healthInsurancePremium || 0, 25000) +
                        Math.min(profile.npsContribution || 0, 50000);
  const taxScore = (actualClaimed / totalPossible) * 100;

  // Retirement score
  const yearsLeft = Math.max(1, 60 - profile.age);
  const fireNumber = annualExpenses * 25 * Math.pow(1.07, yearsLeft);
  let retirementScore = 0;
  if (fireNumber > 0) {
    retirementScore = Math.min(100, (profile.existingCorpus / fireNumber) * 100);
  }

  // Overall weighted
  const overall = (emergencyScore * 0.20) + (insuranceScore * 0.20) + (investmentScore * 0.20) + (debtScore * 0.15) + (taxScore * 0.10) + (retirementScore * 0.15);

  return {
    overall: Math.round(overall),
    emergency: Math.round(emergencyScore),
    insurance: Math.round(insuranceScore),
    investment: Math.round(investmentScore),
    debt: Math.round(debtScore),
    tax: Math.round(taxScore),
    retirement: Math.round(retirementScore)
  };
};

export const getGrade = (score) => {
  if (score >= 85) return 'A';
  if (score >= 70) return 'B';
  if (score >= 55) return 'C';
  if (score >= 40) return 'D';
  return 'F';
};
