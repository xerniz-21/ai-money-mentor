import { generateCouplesplan } from '../services/geminiService.js';

export const analyzeCouples = async (req, res) => {
  try {
    const { partner1, partner2, jointGoals } = req.body;
    
    if (!partner1 || !partner2) {
      return res.status(400).json({ success: false, message: 'Profiles for both partners are required' });
    }

    const plan = await generateCouplesplan(partner1, partner2, jointGoals || []);
    res.json({ success: true, plan });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
