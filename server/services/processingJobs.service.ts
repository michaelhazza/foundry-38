import { eq, and, sql } from 'drizzle-orm';
import { db } from '../db/index.js';
import { processingJobs, dataSources } from '../db/schema/index.js';
import { AppError, NotFoundError } from '../errors/index.js';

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

  // Join via dataSource to filter by projectId
  const conditions = and(
    eq(processingJobs.organizationId, organizationId),
    sql`${processingJobs.dataSourceId} IN (
      SELECT id FROM data_sources
      WHERE project_id = ${projectId} AND organization_id = ${organizationId}
    )`,
  );

  const [items, countResult] = await Promise.all([
    db
      .select()
      .from(processingJobs)
      .where(conditions)
      .limit(limit)
      .offset(offset),
    db
      .select({ count: sql<number>`count(*)` })
      .from(processingJobs)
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
  const [job] = await db
    .select()
    .from(processingJobs)
    .where(
      and(
        eq(processingJobs.id, id),
        eq(processingJobs.organizationId, organizationId),
        sql`${processingJobs.dataSourceId} IN (
          SELECT id FROM data_sources
          WHERE project_id = ${projectId} AND organization_id = ${organizationId}
        )`,
      ),
    )
    .limit(1);

  if (!job) {
    throw new NotFoundError('Processing job not found');
  }

  return job;
}

export async function create({
  data,
  projectId,
  organizationId,
}: {
  data: {
    dataSourceId: number;
    type: string;
    config?: unknown;
  };
  projectId: number;
  organizationId: number;
}) {
  // Verify the data source belongs to the project and org
  const [dataSource] = await db
    .select()
    .from(dataSources)
    .where(
      and(
        eq(dataSources.id, data.dataSourceId),
        eq(dataSources.projectId, projectId),
        eq(dataSources.organizationId, organizationId),
      ),
    )
    .limit(1);

  if (!dataSource) {
    throw new NotFoundError('Data source not found in this project');
  }

  const [job] = await db
    .insert(processingJobs)
    .values({
      dataSourceId: data.dataSourceId,
      type: data.type,
      config: data.config,
      organizationId,
    })
    .returning();

  return job;
}

export async function cancel({
  id,
  projectId,
  organizationId,
}: {
  id: number;
  projectId: number;
  organizationId: number;
}) {
  const existing = await getById({ id, projectId, organizationId });

  if (existing.status === 'completed' || existing.status === 'failed') {
    throw new AppError(
      'Cannot cancel a job that is already completed or failed',
      400,
      'INVALID_STATE',
    );
  }

  const [job] = await db
    .update(processingJobs)
    .set({
      status: 'failed',
      errorMessage: 'Cancelled by user',
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(processingJobs.id, id),
        eq(processingJobs.organizationId, organizationId),
      ),
    )
    .returning();

  return job;
}

export async function remove({
  id,
  projectId,
  organizationId,
}: {
  id: number;
  projectId: number;
  organizationId: number;
}) {
  const existing = await getById({ id, projectId, organizationId });

  if (existing.status === 'running') {
    throw new AppError(
      'Cannot delete a running job. Cancel it first.',
      400,
      'INVALID_STATE',
    );
  }

  await db
    .delete(processingJobs)
    .where(
      and(
        eq(processingJobs.id, id),
        eq(processingJobs.organizationId, organizationId),
      ),
    );
}
