import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { authenticate, requireRole } from '../middleware/auth.js';
import * as schemaMappingsService from '../services/schemaMappings.service.js';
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

const createSchemaMappingSchema = z.object({
  sourceSchema: z.any(),
  targetSchema: z.any(),
  fieldMappings: z.any(),
  transformationRules: z.any().optional(),
});

const updateSchemaMappingSchema = z.object({
  sourceSchema: z.any().optional(),
  targetSchema: z.any().optional(),
  fieldMappings: z.any().optional(),
  transformationRules: z.any().optional(),
});

// All routes require authentication
router.use(authenticate);

// GET /:projectId/schema-mappings - List schema mappings
router.get(
  '/:projectId/schema-mappings',
  asyncHandler(async (req: Request, res: Response) => {
    const projectId = requireIntParam(req.params.projectId, 'projectId');
    const result = await schemaMappingsService.getAll({ projectId, organizationId: req.user!.organizationId });
    sendSuccess(res, result);
  }),
);

// GET /:projectId/schema-mappings/:id - Get schema mapping
router.get(
  '/:projectId/schema-mappings/:id',
  asyncHandler(async (req: Request, res: Response) => {
    const projectId = requireIntParam(req.params.projectId, 'projectId');
    const id = requireIntParam(req.params.id, 'id');
    const result = await schemaMappingsService.getById({ id, projectId, organizationId: req.user!.organizationId });
    sendSuccess(res, result);
  }),
);

// POST /:projectId/schema-mappings - Create schema mapping
router.post(
  '/:projectId/schema-mappings',
  validateBody(createSchemaMappingSchema),
  asyncHandler(async (req: Request, res: Response) => {
    const projectId = requireIntParam(req.params.projectId, 'projectId');
    const result = await schemaMappingsService.create({ data: req.body, projectId, organizationId: req.user!.organizationId });
    sendCreated(res, result);
  }),
);

// PATCH /:projectId/schema-mappings/:id - Update schema mapping
router.patch(
  '/:projectId/schema-mappings/:id',
  validateBody(updateSchemaMappingSchema),
  asyncHandler(async (req: Request, res: Response) => {
    const projectId = requireIntParam(req.params.projectId, 'projectId');
    const id = requireIntParam(req.params.id, 'id');
    const result = await schemaMappingsService.update({ id, data: req.body, projectId, organizationId: req.user!.organizationId });
    sendSuccess(res, result);
  }),
);

// DELETE /:projectId/schema-mappings/:id - Delete schema mapping
router.delete(
  '/:projectId/schema-mappings/:id',
  asyncHandler(async (req: Request, res: Response) => {
    const projectId = requireIntParam(req.params.projectId, 'projectId');
    const id = requireIntParam(req.params.id, 'id');
    await schemaMappingsService.remove({ id, projectId, organizationId: req.user!.organizationId });
    sendNoContent(res);
  }),
);

export const schemaMappingsRoutes = router;
