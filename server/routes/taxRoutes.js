import express from 'express';
import { analyzeTaxManual, analyzeForm16 } from '../controllers/taxController.js';
import { protect } from '../middleware/auth.js';
import { uploadPdf } from '../middleware/upload.js';
import { aiRateLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

router.use(protect);
router.post('/manual', aiRateLimiter, analyzeTaxManual);
router.post('/form16', uploadPdf, aiRateLimiter, analyzeForm16);

export default router;
