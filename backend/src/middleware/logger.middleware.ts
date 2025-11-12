import { Request, Response, NextFunction } from 'express';

/**
 * Request logging middleware
 * Logs HTTP method, path, status code, and response time
 */
export const requestLogger = (req: Request, res: Response, next: NextFunction): void => {
  const startTime = Date.now();

  // Store original end function
  const originalEnd = res.end;

  // Override end function to log after response
  res.end = function (this: Response, ...args: any[]): Response {
    const duration = Date.now() - startTime;
    const statusCode = res.statusCode;
    
    // Color code based on status
    const statusColor = 
      statusCode >= 500 ? '🔴' :
      statusCode >= 400 ? '🟠' :
      statusCode >= 300 ? '🟡' :
      statusCode >= 200 ? '🟢' : '⚪';

    // Log format: [STATUS] METHOD PATH - DURATION
    console.log(
      `${statusColor} ${statusCode} ${req.method} ${req.path} - ${duration}ms`
    );

    // Call original end function
    // @ts-ignore - complex overload matching
    return originalEnd.apply(this, args);
  };

  next();
};

/**
 * Skip logging for specific paths (like health checks)
 */
export const skipLoggingFor = (paths: string[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (paths.includes(req.path)) {
      return next();
    }
    
    requestLogger(req, res, next);
  };
};