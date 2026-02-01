import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { authenticate, requireRole } from '../middleware/auth.js';
import * as deidentificationRulesService from '../services/deidentificationRules.service.js';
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

const createDeidentificationRuleSchema = z.object({
  ruleName: z.string(),
  piiType: z.string(),
  detectionMethod: z.string(),
  maskingStrategy: z.string(),
  ruleConfig: z.any().optional(),
});

const updateDeidentificationRuleSchema = z.object({
  ruleName: z.string().optional(),
  piiType: z.string().optional(),
  detectionMethod: z.string().optional(),
  maskingStrategy: z.string().optional(),
  ruleConfig: z.any().optional(),
});

// All routes require authentication
router.use(authenticate);

// GET /:projectId/deidentification-rules - List deidentification rules
router.get(
  '/:projectId/deidentification-rules',
  asyncHandler(async (req: Request, res: Response) => {
    const projectId = requireIntParam(req.params.projectId, 'projectId');
    const result = await deidentificationRulesService.getAll({ projectId, organizationId: req.user!.organizationId });
    sendSuccess(res, result);
  }),
);

// GET /:projectId/deidentification-rules/:id - Get deidentification rule
router.get(
  '/:projectId/deidentification-rules/:id',
  asyncHandler(async (req: Request, res: Response) => {
    const projectId = requireIntParam(req.params.projectId, 'projectId');
    const id = requireIntParam(req.params.id, 'id');
    const result = await deidentificationRulesService.getById({ id, projectId, organizationId: req.user!.organizationId });
    sendSuccess(res, result);
  }),
);

// POST /:projectId/deidentification-rules - Create deidentification rule
router.post(
  '/:projectId/deidentification-rules',
  validateBody(createDeidentificationRuleSchema),
  asyncHandler(async (req: Request, res: Response) => {
    const projectId = requireIntParam(req.params.projectId, 'projectId');
    const result = await deidentificationRulesService.create({ data: req.body, projectId, organizationId: req.user!.organizationId });
    sendCreated(res, result);
  }),
);

// PATCH /:projectId/deidentification-rules/:id - Update deidentification rule
router.patch(
  '/:projectId/deidentification-rules/:id',
  validateBody(updateDeidentificationRuleSchema),
  asyncHandler(async (req: Request, res: Response) => {
    const projectId = requireIntParam(req.params.projectId, 'projectId');
    const id = requireIntParam(req.params.id, 'id');
    const result = await deidentificationRulesService.update({ id, data: req.body, projectId, organizationId: req.user!.organizationId });
    sendSuccess(res, result);
  }),
);

// DELETE /:projectId/deidentification-rules/:id - Delete deidentification rule
router.delete(
  '/:projectId/deidentification-rules/:id',
  asyncHandler(async (req: Request, res: Response) => {
    const projectId = requireIntParam(req.params.projectId, 'projectId');
    const id = requireIntParam(req.params.id, 'id');
    await deidentificationRulesService.remove({ id, projectId, organizationId: req.user!.organizationId });
    sendNoContent(res);
  }),
);

export const deidentificationRulesRoutes = router;
