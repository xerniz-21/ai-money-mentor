import express from 'express';
import { getPortfolio, analyzePortfolio, analyzeFundsJson } from '../controllers/portfolioController.js';
import { protect } from '../middleware/auth.js';
import { uploadPdf } from '../middleware/upload.js';
import { aiRateLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

router.use(protect);
router.get('/', getPortfolio);
router.post('/analyze', uploadPdf, aiRateLimiter, analyzePortfolio);
router.post('/analyze-funds', aiRateLimiter, analyzeFundsJson);

export default router;
