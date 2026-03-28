import express from 'express';
import { getFireRoadmap, getGoals, createGoal, updateGoal } from '../controllers/fireController.js';
import { protect } from '../middleware/auth.js';
import { aiRateLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

router.use(protect);
router.get('/roadmap', aiRateLimiter, getFireRoadmap);
router.route('/goals')
  .get(getGoals)
  .post(createGoal);
router.put('/goals/:id', updateGoal);

export default router;
