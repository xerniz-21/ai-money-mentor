import rateLimit from 'express-rate-limit';

export const aiRateLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 20, // Limit each IP/user to 20 requests per `window` (here, per hour)
  standardHeaders: true,
  legacyHeaders: false,
  validate: { default: false },
  keyGenerator: (req, res) => {
    return req.user ? req.user.id : (req.ip || 'unknown');
  },
  message: {
    success: false,
    message: 'Too many AI requests from this user, please try again after an hour'
  }
});

export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // Limit each IP to 10 requests per `window` (here, per 15 minutes)
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many authentication attempts, please try again after 15 minutes'
  }
});
