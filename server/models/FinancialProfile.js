import mongoose from 'mongoose';

const financialProfileSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', unique: true, required: true },
  age: { type: Number, required: true },
  city: { type: String, required: true },
  dependents: { type: Number, default: 0 },
  maritalStatus: { type: String, enum: ['single', 'married'], required: true },
  
  monthlyIncome: { type: Number, required: true },
  annualBonus: { type: Number, default: 0 },
  otherIncome: { type: Number, default: 0 },
  employmentType: { type: String, enum: ['salaried', 'self-employed', 'business'], required: true },
  
  monthlyExpenses: { type: Number, required: true },
  monthlyEmi: { type: Number, default: 0 },
  rentPaid: { type: Number, default: 0 },
  
  emergencyFund: { type: Number, default: 0 },
  savingsBalance: { type: Number, default: 0 },
  existingCorpus: { type: Number, default: 0 },
  propertyValue: { type: Number, default: 0 },
  
  homeLoanOutstanding: { type: Number, default: 0 },
  carLoanOutstanding: { type: Number, default: 0 },
  creditCardDebt: { type: Number, default: 0 },
  otherDebt: { type: Number, default: 0 },
  
  termInsuranceCover: { type: Number, default: 0 },
  termInsurancePremium: { type: Number, default: 0 },
  healthInsuranceCover: { type: Number, default: 0 },
  healthInsurancePremium: { type: Number, default: 0 },
  
  riskTolerance: { type: String, enum: ['conservative', 'moderate', 'aggressive'], required: true },
  investmentHorizon: { type: Number },
  existingSips: [{
    fundName: String,
    monthlyAmount: Number,
    category: String
  }],
  
  taxRegime: { type: String, enum: ['old', 'new', 'unknown'], default: 'unknown' },
  section80cInvestments: { type: Number, default: 0 },
  npsContribution: { type: Number, default: 0 },
  homeLoanInterest: { type: Number, default: 0 },
  
  healthScore: {
    overall: Number,
    emergency: Number,
    insurance: Number,
    investment: Number,
    debt: Number,
    tax: Number,
    retirement: Number,
    insights: [{
      dimension: String,
      score: Number,
      insight: String,
      topPriority: Number,
      actions: [{
        title: String,
        detail: String,
        impact: String,
        urgency: String,
        estimatedBenefit: String
      }]
    }],
    calculatedAt: Date
  }
}, { timestamps: true });

export default mongoose.model('FinancialProfile', financialProfileSchema);
