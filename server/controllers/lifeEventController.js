import FinancialProfile from '../models/FinancialProfile.js';
import { generateLifeEventPlan } from '../services/geminiService.js';

export const analyzeLifeEvent = async (req, res) => {
  try {
    const { eventType, eventData } = req.body;
    
    if (!eventType || !eventData) {
      return res.status(400).json({ success: false, message: 'Event type and data are required' });
    }

    const profile = await FinancialProfile.findOne({ userId: req.user.id });
    if (!profile) {
      return res.status(404).json({ success: false, message: 'Profile not found' });
    }

    const plan = await generateLifeEventPlan(eventType, eventData, profile);
    res.json({ success: true, plan });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
