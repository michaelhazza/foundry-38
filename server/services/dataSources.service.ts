import { eq, and, isNull, sql } from 'drizzle-orm';
import { db } from '../db/index.js';
import { dataSources, processingJobs } from '../db/schema/index.js';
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
    eq(dataSources.projectId, projectId),
    eq(dataSources.organizationId, organizationId),
    isNull(dataSources.deletedAt),
  );

  const [items, countResult] = await Promise.all([
    db
      .select()
      .from(dataSources)
      .where(conditions)
      .limit(limit)
      .offset(offset),
    db
      .select({ count: sql<number>`count(*)` })
      .from(dataSources)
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
  const [dataSource] = await db
    .select()
    .from(dataSources)
    .where(
      and(
        eq(dataSources.id, id),
        eq(dataSources.projectId, projectId),
        eq(dataSources.organizationId, organizationId),
        isNull(dataSources.deletedAt),
      ),
    )
    .limit(1);

  if (!dataSource) {
    throw new NotFoundError('Data source not found');
  }

  return dataSource;
}

export async function create({
  data,
  projectId,
  organizationId,
}: {
  data: {
    name: string;
    type: string;
    filePath?: string;
    connectionConfig?: unknown;
  };
  projectId: number;
  organizationId: number;
}) {
  const [dataSource] = await db
    .insert(dataSources)
    .values({
      name: data.name,
      type: data.type,
      filePath: data.filePath,
      connectionConfig: data.connectionConfig,
      projectId,
      organizationId,
    })
    .returning();

  return dataSource;
}

export async function uploadFile({
  id,
  projectId,
  organizationId,
  file,
}: {
  id: number;
  projectId: number;
  organizationId: number;
  file: { path: string };
}) {
  const [existing] = await db
    .select()
    .from(dataSources)
    .where(
      and(
        eq(dataSources.id, id),
        eq(dataSources.projectId, projectId),
        eq(dataSources.organizationId, organizationId),
        isNull(dataSources.deletedAt),
      ),
    )
    .limit(1);

  if (!existing) {
    throw new NotFoundError('Data source not found');
  }

  const [dataSource] = await db
    .update(dataSources)
    .set({
      filePath: file.path,
      status: 'uploaded',
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(dataSources.id, id),
        eq(dataSources.organizationId, organizationId),
      ),
    )
    .returning();

  return dataSource;
}

export async function update({
  id,
  data,
  projectId,
  organizationId,
}: {
  id: number;
  data: {
    name?: string;
    type?: string;
    connectionConfig?: unknown;
    status?: string;
    recordCount?: number;
  };
  projectId: number;
  organizationId: number;
}) {
  const [existing] = await db
    .select()
    .from(dataSources)
    .where(
      and(
        eq(dataSources.id, id),
        eq(dataSources.projectId, projectId),
        eq(dataSources.organizationId, organizationId),
        isNull(dataSources.deletedAt),
      ),
    )
    .limit(1);

  if (!existing) {
    throw new NotFoundError('Data source not found');
  }

  const [dataSource] = await db
    .update(dataSources)
    .set({ ...data, updatedAt: new Date() })
    .where(
      and(
        eq(dataSources.id, id),
        eq(dataSources.organizationId, organizationId),
      ),
    )
    .returning();

  return dataSource;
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
    .from(dataSources)
    .where(
      and(
        eq(dataSources.id, id),
        eq(dataSources.projectId, projectId),
        eq(dataSources.organizationId, organizationId),
        isNull(dataSources.deletedAt),
      ),
    )
    .limit(1);

  if (!existing) {
    throw new NotFoundError('Data source not found');
  }

  const now = new Date();

  await db.transaction(async (tx) => {
    await tx
      .update(dataSources)
      .set({ deletedAt: now, updatedAt: now })
      .where(
        and(
          eq(dataSources.id, id),
          eq(dataSources.organizationId, organizationId),
        ),
      );

    // Cascade: mark related processing jobs as failed
    await tx
      .update(processingJobs)
      .set({
        status: 'failed',
        errorMessage: 'Data source deleted',
        updatedAt: now,
      })
      .where(
        and(
          eq(processingJobs.dataSourceId, id),
          eq(processingJobs.organizationId, organizationId),
        ),
      );
  });
}
