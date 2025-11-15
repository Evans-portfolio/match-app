import rateLimit from 'express-rate-limit';
import config from '../config';

/**
 * Handler for rate limit exceeded - ensures CORS headers are sent
 */
const rateLimitHandler = (_req: any, res: any) => {
  res.status(429).json({
    error: 'Too many requests',
    message: 'You have exceeded the rate limit. Please try again later.',
    retryAfter: res.getHeader('Retry-After'),
  });
};

/**
 * Rate limiter for authentication endpoints
 * Prevents brute force attacks
 */
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 requests per window
  message: 'Too many login attempts, please try again after 15 minutes',
  standardHeaders: true,
  legacyHeaders: false,
  handler: rateLimitHandler,
  skip: (req) => {
    // Always skip OPTIONS (CORS preflight)
    if (req.method === 'OPTIONS') return true;
    // Skip if rate limiting is disabled
    return !config.features.rateLimiting;
  },
});

/**
 * Rate limiter for registration endpoint
 */
export const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 3, // 3 registrations per hour
  message: 'Too many accounts created from this IP, please try again after an hour',
  standardHeaders: true,
  legacyHeaders: false,
  handler: rateLimitHandler,
  skip: (req) => {
    // Always skip OPTIONS (CORS preflight)
    if (req.method === 'OPTIONS') return true;
    // Skip if rate limiting is disabled
    return !config.features.rateLimiting;
  },
});

/**
 * General API rate limiter
 */
export const apiLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.maxRequests,
  message: 'Too many requests from this IP, please try again later',
  standardHeaders: true,
  legacyHeaders: false,
  handler: rateLimitHandler,
  skip: (req) => {
    // Always skip OPTIONS (CORS preflight)
    if (req.method === 'OPTIONS') return true;
    // Skip if rate limiting is disabled
    return !config.features.rateLimiting;
  },
});

/**
 * Rate limiter for message sending
 */
export const messageLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 20, // 20 messages per minute
  message: 'Too many messages sent, please slow down',
  standardHeaders: true,
  legacyHeaders: false,
  handler: rateLimitHandler,
  skip: () => !config.features.rateLimiting, // Skip if disabled
});