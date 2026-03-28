import fs from 'fs';
import Portfolio from '../models/Portfolio.js';
import FinancialProfile from '../models/FinancialProfile.js';
import { parseCAMSStatement } from '../services/pdfParser.js';
import { calculateXirr, calculateOverlap } from '../services/xirrCalculator.js';
import { generatePortfolioXRay } from '../services/geminiService.js';

export const getPortfolio = async (req, res) => {
  try {
    const portfolio = await Portfolio.findOne({ userId: req.user.id });
    if (!portfolio) return res.status(404).json({ success: false, message: 'Portfolio not found' });
    res.json({ success: true, portfolio });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const analyzeFundsJson = async (req, res) => {
  try {
    const { holdings } = req.body;
    if (!holdings || holdings.length === 0) {
      return res.status(400).json({ success: false, message: 'No fund holdings provided' });
    }

    const profile = await FinancialProfile.findOne({ userId: req.user.id });
    if (!profile) {
      return res.status(404).json({ success: false, message: 'Profile not found. Complete onboarding first.' });
    }

    const analysis = await generatePortfolioXRay(holdings, profile);
    res.json({ success: true, analysis });
  } catch (err) {
    console.error('Portfolio JSON analysis error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
};

export const analyzePortfolio = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }

    const profile = await FinancialProfile.findOne({ userId: req.user.id });
    if (!profile) {
      fs.unlinkSync(req.file.path);
      return res.status(404).json({ success: false, message: 'Profile not found' });
    }

    // 1. Parse PDF
    const { parsedHoldings } = await parseCAMSStatement(req.file.path);
    
    // 2. Calculate XIRR for each holding
    const processedHoldings = parsedHoldings.map(holding => {
      const holdingCashflows = holding.transactions.map(t => ({ amount: t.amount, date: t.date }));
      // Add current value as final positive cashflow
      if (holding.currentValue) {
        holdingCashflows.push({ amount: holding.currentValue, date: new Date() });
      }
      holding.xirrContribution = calculateXirr(holdingCashflows);
      return holding;
    });

    // 3. Optional: Calculate overlap matrix
    const overlapMatrix = {};
    for (let i = 0; i < processedHoldings.length; i++) {
      for (let j = i + 1; j < processedHoldings.length; j++) {
        const overlap = calculateOverlap(processedHoldings[i], processedHoldings[j]);
        overlapMatrix[`${processedHoldings[i].schemeName}_${processedHoldings[j].schemeName}`] = overlap;
      }
    }

    // 4. Get Gemini analysis
    const analysis = await generatePortfolioXRay(processedHoldings, profile);

    // 5. Save/Update Portfolio in DB
    const portfolioData = {
      userId: req.user.id,
      holdings: processedHoldings,
      totalInvested: analysis.summary.totalInvested,
      currentValue: analysis.summary.currentValue,
      xirr: analysis.summary.xirr,
      overlapMatrix,
      expenseRatioDrag: analysis.expenseRatioDrag,
      rebalancingPlan: analysis.rebalancingPlan,
      lastUpdated: new Date(),
      sourceFile: req.file.originalname
    };

    let portfolio = await Portfolio.findOne({ userId: req.user.id });
    if (portfolio) {
      Object.assign(portfolio, portfolioData);
    } else {
      portfolio = new Portfolio(portfolioData);
    }
    await portfolio.save();

    // Cleanup
    fs.unlinkSync(req.file.path);

    // Merge DB holding details into analysis for frontend
    res.json({ success: true, analysis: { ...analysis, holdings: processedHoldings }, portfolioId: portfolio._id });
  } catch (err) {
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({ success: false, message: err.message });
  }
};

