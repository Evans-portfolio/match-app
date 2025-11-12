import dotenv from 'dotenv';
import path from 'path';

// Load .env from project root
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

export const config = {
  // Server
  port: parseInt(process.env.BACKEND_PORT || process.env.PORT || '3000', 10),
  host: process.env.BACKEND_HOST || 'localhost',
  nodeEnv: process.env.NODE_ENV || 'development',
  apiPrefix: process.env.API_PREFIX || '/api',
  
  // Database
  databaseUrl: process.env.DATABASE_URL!,
  
  // JWT
  jwt: {
    secret: process.env.JWT_SECRET!,
    expiresIn: (process.env.JWT_EXPIRES_IN || '7d') as string,
    refreshExpiresIn: (process.env.JWT_REFRESH_EXPIRES_IN || '30d') as string,
  },
  
  // Bcrypt
  bcrypt: {
    saltRounds: parseInt(process.env.BCRYPT_ROUNDS || '10', 10),
  },
  
  // CORS
  cors: {
    origin: process.env.CORS_ORIGIN === '*' 
      ? '*' 
      : (process.env.CORS_ORIGIN?.split(',') || ['http://localhost:5173']),
    credentials: process.env.CORS_CREDENTIALS === 'true',
  },
  
  // Socket.IO
  socket: {
    corsOrigin: process.env.SOCKET_CORS_ORIGIN === '*'
      ? '*'
      : (process.env.SOCKET_CORS_ORIGIN?.split(',') || ['http://localhost:5173']),
    path: process.env.SOCKET_PATH || '/socket.io',
  },
  
  // File Upload
  upload: {
    dir: process.env.UPLOAD_DIR || './uploads',
    maxFileSize: parseInt(process.env.MAX_FILE_SIZE || '5242880', 10), // 5MB default
    allowedMimeTypes: process.env.ALLOWED_IMAGE_TYPES?.split(',') || [
      'image/jpeg', 
      'image/png', 
      'image/webp', 
      'image/gif'
    ],
  },
  
  // Rate Limiting
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10), // 15 min
    maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100', 10),
    enabled: process.env.ENABLE_RATE_LIMITING !== 'false',
  },
  
  // Recommendation Engine
  recommendation: {
    limit: parseInt(process.env.RECOMMENDATION_LIMIT || '50', 10),
    minCompatibilityScore: parseFloat(process.env.MIN_COMPATIBILITY_SCORE || '0.3'),
    maxDistanceKm: parseInt(process.env.MAX_DISTANCE_KM || '100', 10),
  },
  
  // Logging
  logging: {
    level: process.env.LOG_LEVEL || 'debug',
  },
  
  // Feature Flags
  features: {
    socketIo: process.env.ENABLE_SOCKET_IO !== 'false',
    // Smart rate limiting: disabled in dev by default, always enabled in production
    rateLimiting: process.env.ENABLE_RATE_LIMITING === 'true' 
                  || process.env.NODE_ENV === 'production',
    fileUpload: process.env.ENABLE_FILE_UPLOAD !== 'false',
  },
};

export default config;