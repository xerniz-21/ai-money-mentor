import express from 'express';
import { analyzeLifeEvent } from '../controllers/lifeEventController.js';
import { protect } from '../middleware/auth.js';
import { aiRateLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

router.use(protect);
router.post('/analyze', aiRateLimiter, analyzeLifeEvent);

export default router;
