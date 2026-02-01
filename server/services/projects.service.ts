import { eq, and, isNull, sql } from 'drizzle-orm';
import { db } from '../db/index.js';
import {
  projects,
  dataSources,
  processingJobs,
  schemaMappings,
  deidentificationRules,
  datasets,
} from '../db/schema/index.js';
import { NotFoundError } from '../errors/index.js';

export async function getAll({
  organizationId,
  page = 1,
  limit = 20,
}: {
  organizationId: number;
  page?: number;
  limit?: number;
}) {
  const offset = (page - 1) * limit;
  const conditions = and(
    eq(projects.organizationId, organizationId),
    isNull(projects.deletedAt),
  );

  const [items, countResult] = await Promise.all([
    db
      .select()
      .from(projects)
      .where(conditions)
      .limit(limit)
      .offset(offset),
    db
      .select({ count: sql<number>`count(*)` })
      .from(projects)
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
  organizationId,
}: {
  id: number;
  organizationId: number;
}) {
  const [project] = await db
    .select()
    .from(projects)
    .where(
      and(
        eq(projects.id, id),
        eq(projects.organizationId, organizationId),
        isNull(projects.deletedAt),
      ),
    )
    .limit(1);

  if (!project) {
    throw new NotFoundError('Project not found');
  }

  return project;
}

export async function create({
  data,
  organizationId,
  ownerId,
}: {
  data: {
    name: string;
    description?: string;
    targetSchema?: string;
  };
  organizationId: number;
  ownerId: number;
}) {
  const [project] = await db
    .insert(projects)
    .values({
      name: data.name,
      description: data.description,
      targetSchema: data.targetSchema || 'conversational',
      organizationId,
      ownerId,
    })
    .returning();

  return project;
}

export async function update({
  id,
  data,
  organizationId,
}: {
  id: number;
  data: {
    name?: string;
    description?: string;
    targetSchema?: string;
  };
  organizationId: number;
}) {
  const [existing] = await db
    .select()
    .from(projects)
    .where(
      and(
        eq(projects.id, id),
        eq(projects.organizationId, organizationId),
        isNull(projects.deletedAt),
      ),
    )
    .limit(1);

  if (!existing) {
    throw new NotFoundError('Project not found');
  }

  const [project] = await db
    .update(projects)
    .set({ ...data, updatedAt: new Date() })
    .where(
      and(
        eq(projects.id, id),
        eq(projects.organizationId, organizationId),
      ),
    )
    .returning();

  return project;
}

export async function softDelete({
  id,
  organizationId,
}: {
  id: number;
  organizationId: number;
}) {
  const [existing] = await db
    .select()
    .from(projects)
    .where(
      and(
        eq(projects.id, id),
        eq(projects.organizationId, organizationId),
        isNull(projects.deletedAt),
      ),
    )
    .limit(1);

  if (!existing) {
    throw new NotFoundError('Project not found');
  }

  const now = new Date();

  await db.transaction(async (tx) => {
    await tx
      .update(projects)
      .set({ deletedAt: now, updatedAt: now })
      .where(
        and(
          eq(projects.id, id),
          eq(projects.organizationId, organizationId),
        ),
      );

    await tx
      .update(dataSources)
      .set({ deletedAt: now, updatedAt: now })
      .where(
        and(
          eq(dataSources.projectId, id),
          eq(dataSources.organizationId, organizationId),
          isNull(dataSources.deletedAt),
        ),
      );

    // processingJobs don't have deletedAt, so we skip soft-delete for them
    // but we mark related ones by setting status to 'cancelled'
    await tx
      .update(processingJobs)
      .set({ status: 'failed', errorMessage: 'Project deleted', updatedAt: now })
      .where(
        and(
          eq(processingJobs.organizationId, organizationId),
          sql`${processingJobs.dataSourceId} IN (
            SELECT id FROM data_sources WHERE project_id = ${id} AND organization_id = ${organizationId}
          )`,
        ),
      );

    await tx
      .delete(schemaMappings)
      .where(
        and(
          eq(schemaMappings.projectId, id),
          eq(schemaMappings.organizationId, organizationId),
        ),
      );

    await tx
      .delete(deidentificationRules)
      .where(
        and(
          eq(deidentificationRules.projectId, id),
          eq(deidentificationRules.organizationId, organizationId),
        ),
      );

    await tx
      .update(datasets)
      .set({ deletedAt: now, updatedAt: now })
      .where(
        and(
          eq(datasets.projectId, id),
          eq(datasets.organizationId, organizationId),
          isNull(datasets.deletedAt),
        ),
      );
  });
}
