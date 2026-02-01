import { Request } from 'express';
import { AppError } from '../errors/index.js';

export function requireIntParam(value: string | undefined, paramName: string): number {
  if (value === undefined || value === null || value === '') {
    throw new AppError(`Missing required parameter: ${paramName}`, 400, 'MISSING_PARAMETER');
  }

  const parsed = parseInt(value, 10);

  if (isNaN(parsed) || parsed < 1) {
    throw new AppError(
      `Invalid parameter: ${paramName} must be a positive integer`,
      400,
      'INVALID_PARAMETER',
      { field: paramName },
    );
  }

  return parsed;
}

export function parseQueryInt(req: Request, paramName: string, defaultValue: number): number {
  const value = req.query[paramName];

  if (value === undefined || value === null || value === '') {
    return defaultValue;
  }

  const parsed = parseInt(String(value), 10);

  if (isNaN(parsed) || parsed < 1) {
    return defaultValue;
  }

  return parsed;
}

export function parsePositiveInt(
  value: string | undefined,
  paramName: string,
  defaultValue: number,
): number {
  if (value === undefined || value === null || value === '') {
    return defaultValue;
  }

  const parsed = parseInt(value, 10);

  if (isNaN(parsed) || parsed < 1) {
    return defaultValue;
  }

  return parsed;
}
