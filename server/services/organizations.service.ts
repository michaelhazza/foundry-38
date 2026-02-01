import { eq } from 'drizzle-orm';
import { db } from '../db/index.js';
import { organizations } from '../db/schema/index.js';
import { NotFoundError } from '../errors/index.js';

export async function getCurrent({
  organizationId,
}: {
  organizationId: number;
}) {
  const [org] = await db
    .select()
    .from(organizations)
    .where(eq(organizations.id, organizationId))
    .limit(1);

  if (!org) {
    throw new NotFoundError('Organization not found');
  }

  return org;
}

export async function update({
  organizationId,
  data,
}: {
  organizationId: number;
  data: {
    name?: string;
    subscriptionTier?: string;
  };
}) {
  const [existing] = await db
    .select()
    .from(organizations)
    .where(eq(organizations.id, organizationId))
    .limit(1);

  if (!existing) {
    throw new NotFoundError('Organization not found');
  }

  const [org] = await db
    .update(organizations)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(organizations.id, organizationId))
    .returning();

  return org;
}
