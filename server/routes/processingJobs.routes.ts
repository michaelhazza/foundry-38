import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { authenticate, requireRole } from '../middleware/auth.js';
import * as processingJobsService from '../services/processingJobs.service.js';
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

const createProcessingJobSchema = z.object({
  dataSourceId: z.number(),
  type: z.string(),
  config: z.any().optional(),
});

// All routes require authentication
router.use(authenticate);

// GET /:projectId/processing-jobs - List processing jobs (paginated)
router.get(
  '/:projectId/processing-jobs',
  asyncHandler(async (req: Request, res: Response) => {
    const projectId = requireIntParam(req.params.projectId, 'projectId');
    const page = parseQueryInt(req, 'page', 1);
    const pageSize = parseQueryInt(req, 'pageSize', 20);
    const result = await processingJobsService.getAll({ projectId, organizationId: req.user!.organizationId, page, limit: pageSize });
    sendPaginated(res, result.data, result.pagination);
  }),
);

// GET /:projectId/processing-jobs/:id - Get processing job
router.get(
  '/:projectId/processing-jobs/:id',
  asyncHandler(async (req: Request, res: Response) => {
    const projectId = requireIntParam(req.params.projectId, 'projectId');
    const id = requireIntParam(req.params.id, 'id');
    const result = await processingJobsService.getById({ id, projectId, organizationId: req.user!.organizationId });
    sendSuccess(res, result);
  }),
);

// POST /:projectId/processing-jobs - Create processing job
router.post(
  '/:projectId/processing-jobs',
  validateBody(createProcessingJobSchema),
  asyncHandler(async (req: Request, res: Response) => {
    const projectId = requireIntParam(req.params.projectId, 'projectId');
    const result = await processingJobsService.create({ data: req.body, projectId, organizationId: req.user!.organizationId });
    sendCreated(res, result);
  }),
);

// POST /:projectId/processing-jobs/:id/cancel - Cancel processing job
router.post(
  '/:projectId/processing-jobs/:id/cancel',
  asyncHandler(async (req: Request, res: Response) => {
    const projectId = requireIntParam(req.params.projectId, 'projectId');
    const id = requireIntParam(req.params.id, 'id');
    const result = await processingJobsService.cancel({ id, projectId, organizationId: req.user!.organizationId });
    sendSuccess(res, result);
  }),
);

// DELETE /:projectId/processing-jobs/:id - Delete processing job
router.delete(
  '/:projectId/processing-jobs/:id',
  asyncHandler(async (req: Request, res: Response) => {
    const projectId = requireIntParam(req.params.projectId, 'projectId');
    const id = requireIntParam(req.params.id, 'id');
    await processingJobsService.remove({ id, projectId, organizationId: req.user!.organizationId });
    sendNoContent(res);
  }),
);

export const processingJobsRoutes = router;
