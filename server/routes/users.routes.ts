import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { authenticate, requireRole } from '../middleware/auth.js';
import * as usersService from '../services/users.service.js';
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

const createUserSchema = z.object({
  email: z.string().email(),
  password: z.string(),
  name: z.string(),
  role: z.string(),
});

const updateUserSchema = z.object({
  name: z.string().optional(),
  role: z.string().optional(),
});

// All routes require authentication
router.use(authenticate);

// GET / - List users (paginated)
router.get(
  '/',
  asyncHandler(async (req: Request, res: Response) => {
    const page = parseQueryInt(req, 'page', 1);
    const pageSize = parseQueryInt(req, 'pageSize', 20);
    const result = await usersService.getAll({ organizationId: req.user!.organizationId, page, limit: pageSize });
    sendPaginated(res, result.data, result.pagination);
  }),
);

// GET /:id - Get user
router.get(
  '/:id',
  asyncHandler(async (req: Request, res: Response) => {
    const id = requireIntParam(req.params.id, 'id');
    const result = await usersService.getById({ id, organizationId: req.user!.organizationId });
    sendSuccess(res, result);
  }),
);

// POST / - Create user (admin only)
router.post(
  '/',
  requireRole('admin'),
  validateBody(createUserSchema),
  asyncHandler(async (req: Request, res: Response) => {
    const result = await usersService.create({ data: req.body, organizationId: req.user!.organizationId });
    sendCreated(res, result);
  }),
);

// PATCH /:id - Update user (admin only)
router.patch(
  '/:id',
  requireRole('admin'),
  validateBody(updateUserSchema),
  asyncHandler(async (req: Request, res: Response) => {
    const id = requireIntParam(req.params.id, 'id');
    const result = await usersService.update({ id, data: req.body, organizationId: req.user!.organizationId });
    sendSuccess(res, result);
  }),
);

// DELETE /:id - Delete user (admin only)
router.delete(
  '/:id',
  requireRole('admin'),
  asyncHandler(async (req: Request, res: Response) => {
    const id = requireIntParam(req.params.id, 'id');
    await usersService.remove({ id, organizationId: req.user!.organizationId });
    sendNoContent(res);
  }),
);

export const usersRoutes = router;
