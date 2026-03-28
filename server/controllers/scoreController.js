import FinancialProfile from '../models/FinancialProfile.js';
import User from '../models/User.js';
import { calculateHealthScores } from '../services/scoreEngine.js';
import { generateHealthInsights } from '../services/geminiService.js';

export const saveProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const profileData = req.body;
    
    let profile = await FinancialProfile.findOne({ userId });
    
    if (profile) {
      Object.assign(profile, profileData);
    } else {
      profile = new FinancialProfile({ ...profileData, userId });
    }
    
    // Compute scores synchronously
    const scores = calculateHealthScores(profile);
    
    // Update healthScore mostly
    profile.healthScore = {
      ...profile.healthScore,
      ...scores,
      calculatedAt: new Date()
    };
    
    await profile.save();
    
    // Update user profile complete
    await User.findByIdAndUpdate(userId, { isProfileComplete: true });
    
    res.json({ success: true, profile, scores });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const getHealthScore = async (req, res) => {
  try {
    const profile = await FinancialProfile.findOne({ userId: req.user.id });
    if (!profile) {
      return res.status(404).json({ success: false, message: 'Profile not found' });
    }
    
    const scores = calculateHealthScores(profile);
    const insights = await generateHealthInsights(profile, scores);
    
    // Save generated AI insights back to cache
    profile.healthScore = {
      ...profile.healthScore,
      ...scores, // Ensure fresh scores
      insights: insights.insights,
      calculatedAt: new Date()
    };
    
    await profile.save();
    
    res.json({ success: true, scores, insights, profile });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
