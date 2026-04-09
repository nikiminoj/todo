import { Injectable, Logger, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { AnalyticsService } from '../analytics/analytics.service';

@Injectable()
export class LoggingMiddleware implements NestMiddleware {
  private readonly logger = new Logger('HTTP');

  constructor(private readonly analyticsService: AnalyticsService) {}

  use(req: Request, res: Response, next: NextFunction) {
    const start = Date.now();
    res.on('finish', async () => {
      const elapsed = Date.now() - start;
      const message = `${req.method} ${req.originalUrl} ${res.statusCode} ${elapsed}ms`;
      this.logger.log(message);
      await this.analyticsService.increment('requests_total');
    });
    next();
  }
}
