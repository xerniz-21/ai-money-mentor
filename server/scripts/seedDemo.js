import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';
import FinancialProfile from '../models/FinancialProfile.js';
import Goal from '../models/Goal.js';

dotenv.config();

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB Connected for Seeding');

    // Clear previous data
    await User.deleteMany();
    await FinancialProfile.deleteMany();
    await Goal.deleteMany();

    // Create Demo User
    const user = await User.create({
      name: 'Aryan Sharma',
      email: 'demo@moneymentor.ai',
      password: 'Demo@123',
      isProfileComplete: true
    });

    // Create Profile
    await FinancialProfile.create({
      userId: user._id,
      age: 28,
      city: 'Bangalore',
      dependents: 0,
      maritalStatus: 'single',
      monthlyIncome: 150000,
      annualBonus: 200000,
      otherIncome: 0,
      employmentType: 'salaried',
      monthlyExpenses: 60000,
      monthlyEmi: 18000,
      rentPaid: 25000,
      emergencyFund: 120000,
      savingsBalance: 200000,
      existingCorpus: 500000,
      propertyValue: 0,
      homeLoanOutstanding: 0,
      carLoanOutstanding: 200000,
      creditCardDebt: 0,
      otherDebt: 0,
      termInsuranceCover: 10000000,
      termInsurancePremium: 10000,
      healthInsuranceCover: 500000,
      healthInsurancePremium: 8000,
      riskTolerance: 'moderate',
      investmentHorizon: 20,
      taxRegime: 'old',
      section80cInvestments: 100000,
      npsContribution: 25000,
      homeLoanInterest: 0,
      existingSips: [
        { fundName: 'Axis Bluechip', monthlyAmount: 5000, category: 'Large Cap' },
        { fundName: 'Parag Parikh Flexi Cap', monthlyAmount: 5000, category: 'Flexi Cap' },
        { fundName: 'Mirae Asset Emerging Bluechip', monthlyAmount: 3000, category: 'Large & Mid Cap' }
      ]
    });

    // Create Goals
    await Goal.create([
      { userId: user._id, name: 'Early Retirement', type: 'retirement', targetAmount: 50000000, targetYear: 2045, priority: 'high' },
      { userId: user._id, name: 'Home Purchase', type: 'house', targetAmount: 15000000, targetYear: 2030, priority: 'high' },
      { userId: user._id, name: 'Europe Trip', type: 'travel', targetAmount: 500000, targetYear: 2026, priority: 'medium' }
    ]);

    console.log('Seed Data Inserted!');
    process.exit();
  } catch (err) {
    console.error('Error with seed data', err);
    process.exit(1);
  }
};

seedData();
