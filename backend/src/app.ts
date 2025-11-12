import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import path from 'path';
import apiRoutes from './routes';
import { errorHandler, notFoundHandler } from './middleware/error.middleware';
import { skipLoggingFor } from './middleware/logger.middleware';
import { apiLimiter } from './middleware/rateLimiter.middleware';
import config from './config';

const app: Application = express();

// Disable ETag to prevent 304 responses
app.set('etag', false);

// Request logging (skip health check)
app.use(skipLoggingFor(['/health']));

// General rate limiting (smart: disabled in dev, enabled in production)
if (config.features.rateLimiting) {
  app.use('/api/', apiLimiter);
  console.log('✅ Rate limiting enabled');
}

// CORS Middleware
app.use(cors({
  origin: config.cors.origin,
  credentials: config.cors.credentials,
}));
console.log('✅ CORS configured:', config.cors.origin);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Disable caching for API responses
app.use('/api', (_req, res, next) => {
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  res.set('Pragma', 'no-cache');
  res.set('Expires', '0');
  next();
});

// Serve static files (uploaded images)
app.use('/uploads', express.static(path.join(process.cwd(), config.upload.dir)));
console.log('✅ Static files served from:', config.upload.dir);

// API Routes
app.use('/api', apiRoutes);

console.log('✅ API routes registered at /api');

// Health check
app.get('/health', (_req: Request, res: Response) => {
  res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 404 handler
app.use(notFoundHandler);

// Global error handler
app.use(errorHandler);

export default app;