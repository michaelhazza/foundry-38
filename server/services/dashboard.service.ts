import { eq, and, isNull, sql } from 'drizzle-orm';
import { db } from '../db/index.js';
import {
  projects,
  dataSources,
  processingJobs,
  datasets,
} from '../db/schema/index.js';

export async function getStats({
  organizationId,
}: {
  organizationId: number;
}) {
  const [
    projectsCount,
    dataSourcesCount,
    processingJobsCount,
    datasetsCount,
  ] = await Promise.all([
    db
      .select({ count: sql<number>`count(*)` })
      .from(projects)
      .where(
        and(
          eq(projects.organizationId, organizationId),
          isNull(projects.deletedAt),
        ),
      ),
    db
      .select({ count: sql<number>`count(*)` })
      .from(dataSources)
      .where(
        and(
          eq(dataSources.organizationId, organizationId),
          isNull(dataSources.deletedAt),
        ),
      ),
    db
      .select({ count: sql<number>`count(*)` })
      .from(processingJobs)
      .where(eq(processingJobs.organizationId, organizationId)),
    db
      .select({ count: sql<number>`count(*)` })
      .from(datasets)
      .where(
        and(
          eq(datasets.organizationId, organizationId),
          isNull(datasets.deletedAt),
        ),
      ),
  ]);

  return {
    projects: Number(projectsCount[0].count),
    dataSources: Number(dataSourcesCount[0].count),
    processingJobs: Number(processingJobsCount[0].count),
    datasets: Number(datasetsCount[0].count),
  };
}
