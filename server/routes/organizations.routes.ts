import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { authenticate, requireRole } from '../middleware/auth.js';
import * as organizationsService from '../services/organizations.service.js';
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

const updateOrganizationSchema = z.object({
  name: z.string().optional(),
  subscriptionTier: z.string().optional(),
});

// All routes require authentication
router.use(authenticate);

// GET /current - Get current organization
router.get(
  '/current',
  asyncHandler(async (req: Request, res: Response) => {
    const result = await organizationsService.getCurrent({ organizationId: req.user!.organizationId });
    sendSuccess(res, result);
  }),
);

// PATCH /current - Update organization (admin only)
router.patch(
  '/current',
  requireRole('admin'),
  validateBody(updateOrganizationSchema),
  asyncHandler(async (req: Request, res: Response) => {
    const result = await organizationsService.update({ organizationId: req.user!.organizationId, data: req.body });
    sendSuccess(res, result);
  }),
);

export const organizationsRoutes = router;
