import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { authenticate, requireRole } from '../middleware/auth.js';
import * as dashboardService from '../services/dashboard.service.js';
import { sendSuccess, sendCreated, sendNoContent, sendPaginated } from '../lib/response.js';
import { requireIntParam, parseQueryInt } from '../lib/validation.js';

const router = Router();

const asyncHandler = (fn: Function) => (req: Request, res: Response, next: NextFunction) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

function validateBody<T>(schema: z.ZodSchema<T>) {
  return (req: Request, _res: Response, next: NextFunction) => {
    req.body = schema.parse(req.body);
    next();
  };
}

// All routes require authentication
router.use(authenticate);

// GET /stats - Get dashboard stats
router.get(
  '/stats',
  asyncHandler(async (req: Request, res: Response) => {
    const result = await dashboardService.getStats({ organizationId: req.user!.organizationId });
    sendSuccess(res, result);
  }),
);

export const dashboardRoutes = router;
