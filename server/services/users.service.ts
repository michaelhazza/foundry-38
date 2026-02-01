import bcrypt from 'bcrypt';
import { eq, and, sql } from 'drizzle-orm';
import { db } from '../db/index.js';
import { users } from '../db/schema/index.js';
import { NotFoundError, ConflictError } from '../errors/index.js';

const BCRYPT_COST = 12;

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
  const conditions = eq(users.organizationId, organizationId);

  const [items, countResult] = await Promise.all([
    db
      .select()
      .from(users)
      .where(conditions)
      .limit(limit)
      .offset(offset),
    db
      .select({ count: sql<number>`count(*)` })
      .from(users)
      .where(conditions),
  ]);

  const totalItems = Number(countResult[0].count);

  const sanitized = items.map(({ passwordHash: _ph, ...rest }) => rest);

  return {
    data: sanitized,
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
  const [user] = await db
    .select()
    .from(users)
    .where(and(eq(users.id, id), eq(users.organizationId, organizationId)))
    .limit(1);

  if (!user) {
    throw new NotFoundError('User not found');
  }

  const { passwordHash: _ph, ...userWithoutPassword } = user;
  return userWithoutPassword;
}

export async function create({
  data,
  organizationId,
}: {
  data: {
    email: string;
    password: string;
    name?: string;
    role?: string;
  };
  organizationId: number;
}) {
  const existing = await db
    .select()
    .from(users)
    .where(eq(users.email, data.email))
    .limit(1);

  if (existing.length > 0) {
    throw new ConflictError('A user with this email already exists');
  }

  const passwordHash = await bcrypt.hash(data.password, BCRYPT_COST);

  const [user] = await db
    .insert(users)
    .values({
      email: data.email,
      passwordHash,
      name: data.name,
      role: data.role || 'member',
      organizationId,
    })
    .returning();

  const { passwordHash: _ph, ...userWithoutPassword } = user;
  return userWithoutPassword;
}

export async function update({
  id,
  data,
  organizationId,
}: {
  id: number;
  data: {
    name?: string;
    role?: string;
    email?: string;
  };
  organizationId: number;
}) {
  const [existing] = await db
    .select()
    .from(users)
    .where(and(eq(users.id, id), eq(users.organizationId, organizationId)))
    .limit(1);

  if (!existing) {
    throw new NotFoundError('User not found');
  }

  const [user] = await db
    .update(users)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(users.id, id), eq(users.organizationId, organizationId)))
    .returning();

  const { passwordHash: _ph, ...userWithoutPassword } = user;
  return userWithoutPassword;
}

export async function remove({
  id,
  organizationId,
}: {
  id: number;
  organizationId: number;
}) {
  const [existing] = await db
    .select()
    .from(users)
    .where(and(eq(users.id, id), eq(users.organizationId, organizationId)))
    .limit(1);

  if (!existing) {
    throw new NotFoundError('User not found');
  }

  await db
    .delete(users)
    .where(and(eq(users.id, id), eq(users.organizationId, organizationId)));
}
