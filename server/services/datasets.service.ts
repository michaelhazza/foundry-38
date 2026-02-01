import { eq, and, isNull, sql } from 'drizzle-orm';
import { db } from '../db/index.js';
import { datasets } from '../db/schema/index.js';
import { NotFoundError } from '../errors/index.js';

export async function getAll({
  projectId,
  organizationId,
  page = 1,
  limit = 20,
}: {
  projectId: number;
  organizationId: number;
  page?: number;
  limit?: number;
}) {
  const offset = (page - 1) * limit;
  const conditions = and(
    eq(datasets.projectId, projectId),
    eq(datasets.organizationId, organizationId),
    isNull(datasets.deletedAt),
  );

  const [items, countResult] = await Promise.all([
    db
      .select()
      .from(datasets)
      .where(conditions)
      .limit(limit)
      .offset(offset),
    db
      .select({ count: sql<number>`count(*)` })
      .from(datasets)
      .where(conditions),
  ]);

  const totalItems = Number(countResult[0].count);

  return {
    data: items,
    pagination: {
      page,
      pageSize: limit,
      totalPages: Math.ceil(totalItems / limit),
      totalItems,
    },
  };
}

export async function getById({
  id,
  projectId,
  organizationId,
}: {
  id: number;
  projectId: number;
  organizationId: number;
}) {
  const [dataset] = await db
    .select()
    .from(datasets)
    .where(
      and(
        eq(datasets.id, id),
        eq(datasets.projectId, projectId),
        eq(datasets.organizationId, organizationId),
        isNull(datasets.deletedAt),
      ),
    )
    .limit(1);

  if (!dataset) {
    throw new NotFoundError('Dataset not found');
  }

  return dataset;
}

export async function create({
  data,
  projectId,
  organizationId,
}: {
  data: {
    name: string;
    format: string;
    filePath: string;
    recordCount: number;
    processingJobId: number;
    metadata?: unknown;
  };
  projectId: number;
  organizationId: number;
}) {
  const [dataset] = await db
    .insert(datasets)
    .values({
      name: data.name,
      format: data.format,
      filePath: data.filePath,
      recordCount: data.recordCount,
      processingJobId: data.processingJobId,
      metadata: data.metadata,
      projectId,
      organizationId,
    })
    .returning();

  return dataset;
}

export async function download({
  id,
  projectId,
  organizationId,
}: {
  id: number;
  projectId: number;
  organizationId: number;
}) {
  const dataset = await getById({ id, projectId, organizationId });
  return { filePath: dataset.filePath };
}

export async function softDelete({
  id,
  projectId,
  organizationId,
}: {
  id: number;
  projectId: number;
  organizationId: number;
}) {
  const [existing] = await db
    .select()
    .from(datasets)
    .where(
      and(
        eq(datasets.id, id),
        eq(datasets.projectId, projectId),
        eq(datasets.organizationId, organizationId),
        isNull(datasets.deletedAt),
      ),
    )
    .limit(1);

  if (!existing) {
    throw new NotFoundError('Dataset not found');
  }

  const now = new Date();

  const [dataset] = await db
    .update(datasets)
    .set({ deletedAt: now, updatedAt: now })
    .where(
      and(
        eq(datasets.id, id),
        eq(datasets.organizationId, organizationId),
      ),
    )
    .returning();

  return dataset;
}
