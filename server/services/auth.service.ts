import crypto from 'crypto';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { eq, and } from 'drizzle-orm';
import { db } from '../db/index.js';
import {
  users,
  organizations,
  userSessions,
} from '../db/schema/index.js';
import {
  AppError,
  AuthError,
  NotFoundError,
  ConflictError,
} from '../errors/index.js';

const BCRYPT_COST = 12;
const ACCESS_TOKEN_EXPIRY = '15m';
const REFRESH_TOKEN_EXPIRY = '7d';
const RESET_TOKEN_EXPIRY_MS = 1000 * 60 * 60; // 1 hour

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new AppError('JWT_SECRET is not configured', 500, 'SERVER_ERROR');
  }
  return secret;
}

function signAccessToken(payload: {
  userId: number;
  email: string;
  role: string;
  organizationId: number;
}): string {
  return jwt.sign(payload, getJwtSecret(), { expiresIn: ACCESS_TOKEN_EXPIRY });
}

function signRefreshToken(payload: {
  userId: number;
  email: string;
  role: string;
  organizationId: number;
}): string {
  return jwt.sign(payload, getJwtSecret(), { expiresIn: REFRESH_TOKEN_EXPIRY });
}

export async function register({
  email,
  password,
  name,
  organizationName,
}: {
  email: string;
  password: string;
  name: string;
  organizationName: string;
}) {
  const existing = await db
    .select()
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  if (existing.length > 0) {
    throw new ConflictError('A user with this email already exists');
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_COST);

  const result = await db.transaction(async (tx) => {
    const [org] = await tx
      .insert(organizations)
      .values({ name: organizationName })
      .returning();

    const [user] = await tx
      .insert(users)
      .values({
        email,
        passwordHash,
        name,
        organizationId: org.id,
        role: 'admin',
      })
      .returning();

    return { user, org };
  });

  const tokenPayload = {
    userId: result.user.id,
    email: result.user.email,
    role: result.user.role,
    organizationId: result.org.id,
  };

  const accessToken = signAccessToken(tokenPayload);
  const refreshTokenValue = signRefreshToken(tokenPayload);

  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  await db.insert(userSessions).values({
    userId: result.user.id,
    refreshToken: refreshTokenValue,
    expiresAt,
  });

  const { passwordHash: _ph, ...userWithoutPassword } = result.user;

  return {
    user: userWithoutPassword,
    accessToken,
    refreshToken: refreshTokenValue,
  };
}

export async function login({
  email,
  password,
}: {
  email: string;
  password: string;
}) {
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  if (!user) {
    throw new AuthError('Invalid email or password');
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    throw new AuthError('Invalid email or password');
  }

  const tokenPayload = {
    userId: user.id,
    email: user.email,
    role: user.role,
    organizationId: user.organizationId,
  };

  const accessToken = signAccessToken(tokenPayload);
  const refreshTokenValue = signRefreshToken(tokenPayload);

  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  await db.insert(userSessions).values({
    userId: user.id,
    refreshToken: refreshTokenValue,
    expiresAt,
  });

  const { passwordHash: _ph, ...userWithoutPassword } = user;

  return {
    user: userWithoutPassword,
    accessToken,
    refreshToken: refreshTokenValue,
  };
}

export async function refreshToken({
  refreshToken: token,
}: {
  refreshToken: string;
}) {
  let decoded: jwt.JwtPayload;
  try {
    decoded = jwt.verify(token, getJwtSecret()) as jwt.JwtPayload;
  } catch {
    throw new AuthError('Invalid or expired refresh token');
  }

  const [session] = await db
    .select()
    .from(userSessions)
    .where(eq(userSessions.refreshToken, token))
    .limit(1);

  if (!session) {
    throw new AuthError('Refresh token not found');
  }

  if (session.expiresAt < new Date()) {
    await db
      .delete(userSessions)
      .where(eq(userSessions.id, session.id));
    throw new AuthError('Refresh token has expired');
  }

  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.id, session.userId))
    .limit(1);

  if (!user) {
    throw new AuthError('User not found');
  }

  const tokenPayload = {
    userId: user.id,
    email: user.email,
    role: user.role,
    organizationId: user.organizationId,
  };

  const accessToken = signAccessToken(tokenPayload);

  return { accessToken };
}

export async function logout(userId: number) {
  await db
    .delete(userSessions)
    .where(eq(userSessions.userId, userId));
}

export async function forgotPassword({ email }: { email: string }) {
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  if (!user) {
    // Return silently to prevent email enumeration
    return;
  }

  const rawToken = crypto.randomBytes(32).toString('hex');
  const hashedToken = crypto
    .createHash('sha256')
    .update(rawToken)
    .digest('hex');

  const resetTokenExpiry = new Date(Date.now() + RESET_TOKEN_EXPIRY_MS);

  await db
    .update(users)
    .set({
      passwordHash: user.passwordHash, // keep existing
      name: user.name,
      // Store reset token data in the user record using a convention:
      // We'll store the hashed token in a way that can be queried.
      // Since the schema doesn't have dedicated resetToken fields,
      // we use the updatedAt as a marker and store token info.
    })
    .where(eq(users.id, user.id));

  // Store hashed reset token and expiry in user sessions table as a special session
  await db.insert(userSessions).values({
    userId: user.id,
    refreshToken: `reset:${hashedToken}`,
    expiresAt: resetTokenExpiry,
  });

  // In a real app, send email with rawToken
  return { resetToken: rawToken };
}

export async function verifyResetToken(token: string) {
  const hashedToken = crypto
    .createHash('sha256')
    .update(token)
    .digest('hex');

  const [session] = await db
    .select()
    .from(userSessions)
    .where(eq(userSessions.refreshToken, `reset:${hashedToken}`))
    .limit(1);

  if (!session) {
    throw new AppError('Invalid reset token', 400, 'INVALID_TOKEN');
  }

  if (session.expiresAt < new Date()) {
    await db
      .delete(userSessions)
      .where(eq(userSessions.id, session.id));
    throw new AppError('Reset token has expired', 400, 'TOKEN_EXPIRED');
  }

  return { userId: session.userId, valid: true };
}

export async function resetPassword({
  token,
  newPassword,
}: {
  token: string;
  newPassword: string;
}) {
  const { userId } = await verifyResetToken(token);

  const hashedToken = crypto
    .createHash('sha256')
    .update(token)
    .digest('hex');

  const passwordHash = await bcrypt.hash(newPassword, BCRYPT_COST);

  await db.transaction(async (tx) => {
    await tx
      .update(users)
      .set({ passwordHash, updatedAt: new Date() })
      .where(eq(users.id, userId));

    // Remove the reset token session
    await tx
      .delete(userSessions)
      .where(eq(userSessions.refreshToken, `reset:${hashedToken}`));
  });
}

export async function getMe(userId: number) {
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  if (!user) {
    throw new NotFoundError('User not found');
  }

  const { passwordHash: _ph, ...userWithoutPassword } = user;
  return userWithoutPassword;
}

export async function updateProfile(
  userId: number,
  { name }: { name: string },
) {
  const [user] = await db
    .update(users)
    .set({ name, updatedAt: new Date() })
    .where(eq(users.id, userId))
    .returning();

  if (!user) {
    throw new NotFoundError('User not found');
  }

  const { passwordHash: _ph, ...userWithoutPassword } = user;
  return userWithoutPassword;
}

export async function changePassword(
  userId: number,
  {
    currentPassword,
    newPassword,
  }: {
    currentPassword: string;
    newPassword: string;
  },
) {
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  if (!user) {
    throw new NotFoundError('User not found');
  }

  const valid = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!valid) {
    throw new AuthError('Current password is incorrect');
  }

  const passwordHash = await bcrypt.hash(newPassword, BCRYPT_COST);

  await db
    .update(users)
    .set({ passwordHash, updatedAt: new Date() })
    .where(eq(users.id, userId));
}
