import express from 'express';
import { saveProfile, getHealthScore } from '../controllers/scoreController.js';
import { protect } from '../middleware/auth.js';
import { aiRateLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

router.use(protect);
router.post('/profile', saveProfile);
router.get('/health', aiRateLimiter, getHealthScore);

export default router;
