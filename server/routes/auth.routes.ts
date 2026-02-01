import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { authenticate, requireRole } from '../middleware/auth.js';
import { authLimiter } from '../middleware/rateLimiter.js';
import * as authService from '../services/auth.service.js';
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

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).regex(/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/),
  name: z.string(),
  organizationName: z.string(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

const refreshSchema = z.object({
  refreshToken: z.string(),
});

const forgotPasswordSchema = z.object({
  email: z.string().email(),
});

const resetPasswordSchema = z.object({
  token: z.string(),
  newPassword: z.string(),
});

const updateProfileSchema = z.object({
  name: z.string(),
});

const changePasswordSchema = z.object({
  currentPassword: z.string(),
  newPassword: z.string(),
});

// POST / - Register (public)
router.post(
  '/',
  authLimiter,
  validateBody(registerSchema),
  asyncHandler(async (req: Request, res: Response) => {
    const result = await authService.register(req.body);
    sendCreated(res, result);
  }),
);

// POST /login - Login (public)
router.post(
  '/login',
  authLimiter,
  validateBody(loginSchema),
  asyncHandler(async (req: Request, res: Response) => {
    const result = await authService.login(req.body);
    sendSuccess(res, result);
  }),
);

// POST /refresh - Refresh token (public)
router.post(
  '/refresh',
  validateBody(refreshSchema),
  asyncHandler(async (req: Request, res: Response) => {
    const result = await authService.refreshToken(req.body);
    sendSuccess(res, result);
  }),
);

// POST /logout - Logout (authenticated)
router.post(
  '/logout',
  authenticate,
  asyncHandler(async (req: Request, res: Response) => {
    await authService.logout(req.user!.userId);
    sendNoContent(res);
  }),
);

// POST /forgot-password - Forgot password (public)
router.post(
  '/forgot-password',
  validateBody(forgotPasswordSchema),
  asyncHandler(async (req: Request, res: Response) => {
    const result = await authService.forgotPassword(req.body);
    sendSuccess(res, result);
  }),
);

// POST /reset-password - Reset password (public)
router.post(
  '/reset-password',
  validateBody(resetPasswordSchema),
  asyncHandler(async (req: Request, res: Response) => {
    const result = await authService.resetPassword(req.body);
    sendSuccess(res, result);
  }),
);

// GET /verify-reset-token/:token - Verify reset token (public)
router.get(
  '/verify-reset-token/:token',
  asyncHandler(async (req: Request, res: Response) => {
    const result = await authService.verifyResetToken(req.params.token);
    sendSuccess(res, result);
  }),
);

// GET /me - Get current user (authenticated)
router.get(
  '/me',
  authenticate,
  asyncHandler(async (req: Request, res: Response) => {
    const result = await authService.getMe(req.user!.userId);
    sendSuccess(res, result);
  }),
);

// PATCH /me - Update profile (authenticated)
router.patch(
  '/me',
  authenticate,
  validateBody(updateProfileSchema),
  asyncHandler(async (req: Request, res: Response) => {
    const result = await authService.updateProfile(req.user!.userId, req.body);
    sendSuccess(res, result);
  }),
);

// PATCH /me/password - Change password (authenticated)
router.patch(
  '/me/password',
  authenticate,
  validateBody(changePasswordSchema),
  asyncHandler(async (req: Request, res: Response) => {
    const result = await authService.changePassword(req.user!.userId, req.body);
    sendSuccess(res, result);
  }),
);

export const authRoutes = router;
