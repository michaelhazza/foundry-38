import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { authenticate } from '../middleware/auth.js';
import * as datasetsService from '../services/datasets.service.js';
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

const createDatasetSchema = z.object({
  name: z.string(),
  format: z.string(),
  processingJobId: z.number(),
  filePath: z.string(),
  recordCount: z.number(),
});

router.use(authenticate);

// GET /:projectId/datasets - List datasets (paginated)
router.get(
  '/:projectId/datasets',
  asyncHandler(async (req: Request, res: Response) => {
    const projectId = requireIntParam(req.params.projectId, 'projectId');
    const page = parseQueryInt(req, 'page', 1);
    const limit = parseQueryInt(req, 'limit', 20);
    const result = await datasetsService.getAll({
      projectId,
      organizationId: req.user!.organizationId,
      page,
      limit,
    });
    sendPaginated(res, result.data, result.pagination);
  }),
);

// GET /:projectId/datasets/:id - Get dataset
router.get(
  '/:projectId/datasets/:id',
  asyncHandler(async (req: Request, res: Response) => {
    const projectId = requireIntParam(req.params.projectId, 'projectId');
    const id = requireIntParam(req.params.id, 'id');
    const result = await datasetsService.getById({
      id,
      projectId,
      organizationId: req.user!.organizationId,
    });
    sendSuccess(res, result);
  }),
);

// POST /:projectId/datasets - Create dataset
router.post(
  '/:projectId/datasets',
  validateBody(createDatasetSchema),
  asyncHandler(async (req: Request, res: Response) => {
    const projectId = requireIntParam(req.params.projectId, 'projectId');
    const result = await datasetsService.create({
      data: req.body,
      projectId,
      organizationId: req.user!.organizationId,
    });
    sendCreated(res, result);
  }),
);

// GET /:projectId/datasets/:id/download - Download dataset
router.get(
  '/:projectId/datasets/:id/download',
  asyncHandler(async (req: Request, res: Response) => {
    const projectId = requireIntParam(req.params.projectId, 'projectId');
    const id = requireIntParam(req.params.id, 'id');
    const result = await datasetsService.download({
      id,
      projectId,
      organizationId: req.user!.organizationId,
    });
    sendSuccess(res, result);
  }),
);

// DELETE /:projectId/datasets/:id - Soft delete dataset
router.delete(
  '/:projectId/datasets/:id',
  asyncHandler(async (req: Request, res: Response) => {
    const projectId = requireIntParam(req.params.projectId, 'projectId');
    const id = requireIntParam(req.params.id, 'id');
    await datasetsService.softDelete({
      id,
      projectId,
      organizationId: req.user!.organizationId,
    });
    sendNoContent(res);
  }),
);

export const datasetsRoutes = router;
