import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { authenticate, requireRole } from '../middleware/auth.js';
import * as projectsService from '../services/projects.service.js';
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

const createProjectSchema = z.object({
  name: z.string(),
  description: z.string().optional(),
  targetSchema: z.any().optional(),
});

const updateProjectSchema = z.object({
  name: z.string().optional(),
  description: z.string().optional(),
  targetSchema: z.any().optional(),
});

// All routes require authentication
router.use(authenticate);

// GET / - List projects (paginated)
router.get(
  '/',
  asyncHandler(async (req: Request, res: Response) => {
    const page = parseQueryInt(req, 'page', 1);
    const pageSize = parseQueryInt(req, 'pageSize', 20);
    const result = await projectsService.getAll({ organizationId: req.user!.organizationId, page, limit: pageSize });
    sendPaginated(res, result.data, result.pagination);
  }),
);

// GET /:id - Get project
router.get(
  '/:id',
  asyncHandler(async (req: Request, res: Response) => {
    const id = requireIntParam(req.params.id, 'id');
    const result = await projectsService.getById({ id, organizationId: req.user!.organizationId });
    sendSuccess(res, result);
  }),
);

// POST / - Create project
router.post(
  '/',
  validateBody(createProjectSchema),
  asyncHandler(async (req: Request, res: Response) => {
    const result = await projectsService.create({ data: req.body, organizationId: req.user!.organizationId, ownerId: req.user!.userId });
    sendCreated(res, result);
  }),
);

// PATCH /:id - Update project
router.patch(
  '/:id',
  validateBody(updateProjectSchema),
  asyncHandler(async (req: Request, res: Response) => {
    const id = requireIntParam(req.params.id, 'id');
    const result = await projectsService.update({ id, data: req.body, organizationId: req.user!.organizationId });
    sendSuccess(res, result);
  }),
);

// DELETE /:id - Soft delete project
router.delete(
  '/:id',
  asyncHandler(async (req: Request, res: Response) => {
    const id = requireIntParam(req.params.id, 'id');
    await projectsService.softDelete({ id, organizationId: req.user!.organizationId });
    sendNoContent(res);
  }),
);

export const projectsRoutes = router;
