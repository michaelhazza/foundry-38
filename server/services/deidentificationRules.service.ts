import { eq, and } from 'drizzle-orm';
import { db } from '../db/index.js';
import { deidentificationRules } from '../db/schema/index.js';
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
    .from(deidentificationRules)
    .where(
      and(
        eq(deidentificationRules.projectId, projectId),
        eq(deidentificationRules.organizationId, organizationId),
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
  const [rule] = await db
    .select()
    .from(deidentificationRules)
    .where(
      and(
        eq(deidentificationRules.id, id),
        eq(deidentificationRules.projectId, projectId),
        eq(deidentificationRules.organizationId, organizationId),
      ),
    )
    .limit(1);

  if (!rule) {
    throw new NotFoundError('Deidentification rule not found');
  }

  return rule;
}

export async function create({
  data,
  projectId,
  organizationId,
}: {
  data: {
    ruleName: string;
    piiType: string;
    detectionMethod: string;
    maskingStrategy: string;
    ruleConfig?: unknown;
  };
  projectId: number;
  organizationId: number;
}) {
  const [rule] = await db
    .insert(deidentificationRules)
    .values({
      ruleName: data.ruleName,
      piiType: data.piiType,
      detectionMethod: data.detectionMethod,
      maskingStrategy: data.maskingStrategy,
      ruleConfig: data.ruleConfig,
      projectId,
      organizationId,
    })
    .returning();

  return rule;
}

export async function update({
  id,
  data,
  projectId,
  organizationId,
}: {
  id: number;
  data: {
    ruleName?: string;
    piiType?: string;
    detectionMethod?: string;
    maskingStrategy?: string;
    ruleConfig?: unknown;
  };
  projectId: number;
  organizationId: number;
}) {
  const [existing] = await db
    .select()
    .from(deidentificationRules)
    .where(
      and(
        eq(deidentificationRules.id, id),
        eq(deidentificationRules.projectId, projectId),
        eq(deidentificationRules.organizationId, organizationId),
      ),
    )
    .limit(1);

  if (!existing) {
    throw new NotFoundError('Deidentification rule not found');
  }

  const [rule] = await db
    .update(deidentificationRules)
    .set({ ...data, updatedAt: new Date() })
    .where(
      and(
        eq(deidentificationRules.id, id),
        eq(deidentificationRules.organizationId, organizationId),
      ),
    )
    .returning();

  return rule;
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
    .from(deidentificationRules)
    .where(
      and(
        eq(deidentificationRules.id, id),
        eq(deidentificationRules.projectId, projectId),
        eq(deidentificationRules.organizationId, organizationId),
      ),
    )
    .limit(1);

  if (!existing) {
    throw new NotFoundError('Deidentification rule not found');
  }

  await db
    .delete(deidentificationRules)
    .where(
      and(
        eq(deidentificationRules.id, id),
        eq(deidentificationRules.organizationId, organizationId),
      ),
    );
}
