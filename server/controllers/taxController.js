import fs from 'fs';
import FinancialProfile from '../models/FinancialProfile.js';
import { generateTaxAnalysis, extractForm16Data } from '../services/geminiService.js';

export const analyzeTaxManual = async (req, res) => {
  try {
    const taxData = req.body;
    const profile = await FinancialProfile.findOne({ userId: req.user.id });
    if (!profile) return res.status(404).json({ success: false, message: 'Profile not found' });

    const analysis = await generateTaxAnalysis(taxData, profile);
    res.json({ success: true, analysis });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const analyzeForm16 = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }

    const profile = await FinancialProfile.findOne({ userId: req.user.id });
    if (!profile) {
      // Cleanup
      fs.unlinkSync(req.file.path);
      return res.status(404).json({ success: false, message: 'Profile not found' });
    }

    // Read file as base64
    const fileBuffer = fs.readFileSync(req.file.path);
    const base64File = fileBuffer.toString('base64');

    // Extract data
    const extractedData = await extractForm16Data(base64File);

    // Generate analysis
    const analysis = await generateTaxAnalysis(extractedData, profile);

    // Cleanup
    fs.unlinkSync(req.file.path);

    res.json({ success: true, analysis, extractedData });
  } catch (err) {
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({ success: false, message: err.message });
  }
};
