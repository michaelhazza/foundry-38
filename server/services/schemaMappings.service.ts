import { eq, and } from 'drizzle-orm';
import { db } from '../db/index.js';
import { schemaMappings } from '../db/schema/index.js';
import { NotFoundError } from '../errors/index.js';

export async function getAll({
  projectId,
  organizationId,
}: {
  projectId: number;
  organizationId: number;
}) {
  const items = await db
    .select()
    .from(schemaMappings)
    .where(
      and(
        eq(schemaMappings.projectId, projectId),
        eq(schemaMappings.organizationId, organizationId),
      ),
    );

  return items;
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
  const [mapping] = await db
    .select()
    .from(schemaMappings)
    .where(
      and(
        eq(schemaMappings.id, id),
        eq(schemaMappings.projectId, projectId),
        eq(schemaMappings.organizationId, organizationId),
      ),
    )
    .limit(1);

  if (!mapping) {
    throw new NotFoundError('Schema mapping not found');
  }

  return mapping;
}

export async function create({
  data,
  projectId,
  organizationId,
}: {
  data: {
    sourceSchema: string;
    targetSchema: string;
    fieldMappings: unknown;
    transformationRules?: unknown;
  };
  projectId: number;
  organizationId: number;
}) {
  const [mapping] = await db
    .insert(schemaMappings)
    .values({
      sourceSchema: data.sourceSchema,
      targetSchema: data.targetSchema,
      fieldMappings: data.fieldMappings,
      transformationRules: data.transformationRules,
      projectId,
      organizationId,
    })
    .returning();

  return mapping;
}

export async function update({
  id,
  data,
  projectId,
  organizationId,
}: {
  id: number;
  data: {
    sourceSchema?: string;
    targetSchema?: string;
    fieldMappings?: unknown;
    transformationRules?: unknown;
  };
  projectId: number;
  organizationId: number;
}) {
  const [existing] = await db
    .select()
    .from(schemaMappings)
    .where(
      and(
        eq(schemaMappings.id, id),
        eq(schemaMappings.projectId, projectId),
        eq(schemaMappings.organizationId, organizationId),
      ),
    )
    .limit(1);

  if (!existing) {
    throw new NotFoundError('Schema mapping not found');
  }

  const [mapping] = await db
    .update(schemaMappings)
    .set({ ...data, updatedAt: new Date() })
    .where(
      and(
        eq(schemaMappings.id, id),
        eq(schemaMappings.organizationId, organizationId),
      ),
    )
    .returning();

  return mapping;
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
  const [existing] = await db
    .select()
    .from(schemaMappings)
    .where(
      and(
        eq(schemaMappings.id, id),
        eq(schemaMappings.projectId, projectId),
        eq(schemaMappings.organizationId, organizationId),
      ),
    )
    .limit(1);

  if (!existing) {
    throw new NotFoundError('Schema mapping not found');
  }

  await db
    .delete(schemaMappings)
    .where(
      and(
        eq(schemaMappings.id, id),
        eq(schemaMappings.organizationId, organizationId),
      ),
    );
}
