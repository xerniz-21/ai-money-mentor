import mongoose from 'mongoose';

const portfolioSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', unique: true, required: true },
  holdings: [{
    schemeName: String,
    isin: String,
    amcName: String,
    category: String,
    units: Number,
    avgNav: Number,
    currentNav: Number,
    investedAmount: Number,
    currentValue: Number,
    absoluteReturn: Number,
    transactions: [{
      date: Date,
      type: { type: String, enum: ['purchase', 'redemption', 'switch_in', 'switch_out', 'dividend'] },
      amount: Number,
      units: Number,
      nav: Number
    }]
  }],
  totalInvested: Number,
  currentValue: Number,
  xirr: Number,
  overlapMatrix: mongoose.Schema.Types.Mixed,
  expenseRatioDrag: {
    weightedAvgExpenseRatio: Number,
    annualDragAmount: Number,
    '10YearDragAmount': Number,
    optimization: String
  },
  rebalancingPlan: mongoose.Schema.Types.Mixed,
  lastUpdated: Date,
  sourceFile: String
}, { timestamps: true });

export default mongoose.model('Portfolio', portfolioSchema);
