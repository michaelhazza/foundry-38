import 'dotenv/config';
import pg from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import bcrypt from 'bcrypt';
import * as schema from '../server/db/schema/index.js';

async function seed() {
  const pool = new pg.Pool({
    connectionString: process.env.DATABASE_URL,
  });

  const db = drizzle(pool, { schema });

  console.log('Seeding admin user...');

  const passwordHash = await bcrypt.hash('Admin123!', 12);

  await db.transaction(async (trx) => {
    const [org] = await trx.insert(schema.organizations).values({
      name: 'Default Organization',
      subscriptionTier: 'free',
    }).returning();

    await trx.insert(schema.users).values({
      organizationId: org.id,
      email: 'admin@foundry.local',
      passwordHash,
      name: 'Admin User',
      role: 'admin',
      emailVerified: true,
    });
  });

  console.log('Seed complete: admin@foundry.local / Admin123!');
  await pool.end();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
