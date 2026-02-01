import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { authenticate } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';
import * as dataSourcesService from '../services/dataSources.service.js';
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

const createDataSourceSchema = z.object({
  name: z.string(),
  type: z.string(),
});

const updateDataSourceSchema = z.object({
  name: z.string().optional(),
  status: z.string().optional(),
});

router.use(authenticate);

// GET /:projectId/data-sources - List data sources (paginated)
router.get(
  '/:projectId/data-sources',
  asyncHandler(async (req: Request, res: Response) => {
    const projectId = requireIntParam(req.params.projectId, 'projectId');
    const page = parseQueryInt(req, 'page', 1);
    const limit = parseQueryInt(req, 'limit', 20);
    const result = await dataSourcesService.getAll({
      projectId,
      organizationId: req.user!.organizationId,
      page,
      limit,
    });
    sendPaginated(res, result.data, result.pagination);
  }),
);

// GET /:projectId/data-sources/:id - Get data source
router.get(
  '/:projectId/data-sources/:id',
  asyncHandler(async (req: Request, res: Response) => {
    const projectId = requireIntParam(req.params.projectId, 'projectId');
    const id = requireIntParam(req.params.id, 'id');
    const result = await dataSourcesService.getById({
      id,
      projectId,
      organizationId: req.user!.organizationId,
    });
    sendSuccess(res, result);
  }),
);

// POST /:projectId/data-sources - Create data source
router.post(
  '/:projectId/data-sources',
  validateBody(createDataSourceSchema),
  asyncHandler(async (req: Request, res: Response) => {
    const projectId = requireIntParam(req.params.projectId, 'projectId');
    const result = await dataSourcesService.create({
      data: req.body,
      projectId,
      organizationId: req.user!.organizationId,
    });
    sendCreated(res, result);
  }),
);

// POST /:projectId/data-sources/:id/upload - Upload file
router.post(
  '/:projectId/data-sources/:id/upload',
  upload.single('file'),
  asyncHandler(async (req: Request, res: Response) => {
    const projectId = requireIntParam(req.params.projectId, 'projectId');
    const id = requireIntParam(req.params.id, 'id');
    const result = await dataSourcesService.uploadFile({
      id,
      projectId,
      organizationId: req.user!.organizationId,
      file: req.file!,
    });
    sendSuccess(res, result);
  }),
);

// PATCH /:projectId/data-sources/:id - Update data source
router.patch(
  '/:projectId/data-sources/:id',
  validateBody(updateDataSourceSchema),
  asyncHandler(async (req: Request, res: Response) => {
    const projectId = requireIntParam(req.params.projectId, 'projectId');
    const id = requireIntParam(req.params.id, 'id');
    const result = await dataSourcesService.update({
      id,
      data: req.body,
      projectId,
      organizationId: req.user!.organizationId,
    });
    sendSuccess(res, result);
  }),
);

// DELETE /:projectId/data-sources/:id - Soft delete data source
router.delete(
  '/:projectId/data-sources/:id',
  asyncHandler(async (req: Request, res: Response) => {
    const projectId = requireIntParam(req.params.projectId, 'projectId');
    const id = requireIntParam(req.params.id, 'id');
    await dataSourcesService.softDelete({
      id,
      projectId,
      organizationId: req.user!.organizationId,
    });
    sendNoContent(res);
  }),
);

export const dataSourcesRoutes = router;
