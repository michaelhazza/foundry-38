import { Response } from 'express';

interface PaginationMeta {
  page: number;
  pageSize: number;
  totalPages: number;
  totalItems: number;
}

export function sendSuccess<T>(res: Response, data: T): void {
  res.status(200).json({
    data,
    meta: {
      timestamp: new Date().toISOString(),
    },
  });
}

export function sendCreated<T>(res: Response, data: T): void {
  res.status(201).json({
    data,
    meta: {
      timestamp: new Date().toISOString(),
    },
  });
}

export function sendNoContent(res: Response): void {
  res.status(204).send();
}

export function sendPaginated<T>(res: Response, data: T[], pagination: PaginationMeta): void {
  res.status(200).json({
    data,
    pagination,
    meta: {
      timestamp: new Date().toISOString(),
    },
  });
}
