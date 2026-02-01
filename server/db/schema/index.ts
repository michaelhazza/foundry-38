import {
  pgTable,
  serial,
  text,
  integer,
  boolean,
  timestamp,
  jsonb,
  index,
  uniqueIndex,
} from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// ============================================================
// ORGANIZATIONS
// ============================================================
export const organizations = pgTable('organizations', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  subscriptionTier: text('subscription_tier').notNull().default('free'),
  deletedAt: timestamp('deleted_at'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
}, (table) => ({
  nameIdx: index('organizations_name_idx').on(table.name),
}));

export const organizationsRelations = relations(organizations, ({ many }) => ({
  users: many(users),
  projects: many(projects),
}));

export type Organization = typeof organizations.$inferSelect;
export type NewOrganization = typeof organizations.$inferInsert;

// ============================================================
// USERS
// ============================================================
export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  organizationId: integer('organization_id')
    .notNull()
    .references(() => organizations.id, { onDelete: 'cascade' }),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  name: text('name'),
  role: text('role').notNull().default('member'),
  emailVerified: boolean('email_verified').notNull().default(false),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
}, (table) => ({
  emailIdx: uniqueIndex('users_email_idx').on(table.email),
  organizationIdx: index('users_organization_idx').on(table.organizationId),
}));

export const usersRelations = relations(users, ({ one, many }) => ({
  organization: one(organizations, {
    fields: [users.organizationId],
    references: [organizations.id],
  }),
  sessions: many(userSessions),
  projects: many(projects),
}));

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type UserRole = 'admin' | 'member' | 'viewer';

// ============================================================
// USER SESSIONS
// ============================================================
export const userSessions = pgTable('user_sessions', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  refreshToken: text('refresh_token').notNull().unique(),
  expiresAt: timestamp('expires_at').notNull(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
}, (table) => ({
  refreshTokenIdx: uniqueIndex('sessions_refresh_token_idx').on(table.refreshToken),
  userIdx: index('sessions_user_idx').on(table.userId),
}));

export const userSessionsRelations = relations(userSessions, ({ one }) => ({
  user: one(users, {
    fields: [userSessions.userId],
    references: [users.id],
  }),
}));

export type UserSession = typeof userSessions.$inferSelect;
export type NewUserSession = typeof userSessions.$inferInsert;

// ============================================================
// PROJECTS
// ============================================================
export const projects = pgTable('projects', {
  id: serial('id').primaryKey(),
  organizationId: integer('organization_id')
    .notNull()
    .references(() => organizations.id, { onDelete: 'cascade' }),
  ownerId: integer('owner_id')
    .notNull()
    .references(() => users.id, { onDelete: 'restrict' }),
  name: text('name').notNull(),
  description: text('description'),
  targetSchema: text('target_schema').notNull().default('conversational'),
  deletedAt: timestamp('deleted_at'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
}, (table) => ({
  organizationIdx: index('projects_organization_idx').on(table.organizationId),
  ownerIdx: index('projects_owner_idx').on(table.ownerId),
}));

export const projectsRelations = relations(projects, ({ one, many }) => ({
  organization: one(organizations, {
    fields: [projects.organizationId],
    references: [organizations.id],
  }),
  owner: one(users, {
    fields: [projects.ownerId],
    references: [users.id],
  }),
  dataSources: many(dataSources),
  schemaMappings: many(schemaMappings),
  deidentificationRules: many(deidentificationRules),
  datasets: many(datasets),
}));

export type Project = typeof projects.$inferSelect;
export type NewProject = typeof projects.$inferInsert;

// ============================================================
// DATA SOURCES
// ============================================================
export const dataSources = pgTable('data_sources', {
  id: serial('id').primaryKey(),
  organizationId: integer('organization_id')
    .notNull()
    .references(() => organizations.id, { onDelete: 'cascade' }),
  projectId: integer('project_id')
    .notNull()
    .references(() => projects.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  type: text('type').notNull(),
  filePath: text('file_path'),
  connectionConfig: jsonb('connection_config'),
  status: text('status').notNull().default('pending'),
  recordCount: integer('record_count'),
  deletedAt: timestamp('deleted_at'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
}, (table) => ({
  projectIdx: index('data_sources_project_idx').on(table.projectId),
  typeIdx: index('data_sources_type_idx').on(table.type),
}));

export const dataSourcesRelations = relations(dataSources, ({ one, many }) => ({
  organization: one(organizations, {
    fields: [dataSources.organizationId],
    references: [organizations.id],
  }),
  project: one(projects, {
    fields: [dataSources.projectId],
    references: [projects.id],
  }),
  processingJobs: many(processingJobs),
}));

export type DataSource = typeof dataSources.$inferSelect;
export type NewDataSource = typeof dataSources.$inferInsert;

// ============================================================
// PROCESSING JOBS
// ============================================================
export const processingJobs = pgTable('processing_jobs', {
  id: serial('id').primaryKey(),
  organizationId: integer('organization_id')
    .notNull()
    .references(() => organizations.id, { onDelete: 'cascade' }),
  dataSourceId: integer('data_source_id')
    .notNull()
    .references(() => dataSources.id, { onDelete: 'cascade' }),
  type: text('type').notNull(),
  status: text('status').notNull().default('pending'),
  config: jsonb('config'),
  processedRecords: integer('processed_records').notNull().default(0),
  failedRecords: integer('failed_records').notNull().default(0),
  errorMessage: text('error_message'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
}, (table) => ({
  dataSourceIdx: index('processing_jobs_data_source_idx').on(table.dataSourceId),
  statusIdx: index('processing_jobs_status_idx').on(table.status),
  organizationIdx: index('processing_jobs_organization_idx').on(table.organizationId),
}));

export const processingJobsRelations = relations(processingJobs, ({ one, many }) => ({
  organization: one(organizations, {
    fields: [processingJobs.organizationId],
    references: [organizations.id],
  }),
  dataSource: one(dataSources, {
    fields: [processingJobs.dataSourceId],
    references: [dataSources.id],
  }),
  datasets: many(datasets),
}));

export type ProcessingJob = typeof processingJobs.$inferSelect;
export type NewProcessingJob = typeof processingJobs.$inferInsert;

// ============================================================
// SCHEMA MAPPINGS
// ============================================================
export const schemaMappings = pgTable('schema_mappings', {
  id: serial('id').primaryKey(),
  organizationId: integer('organization_id')
    .notNull()
    .references(() => organizations.id, { onDelete: 'cascade' }),
  projectId: integer('project_id')
    .notNull()
    .references(() => projects.id, { onDelete: 'cascade' }),
  sourceSchema: text('source_schema').notNull(),
  targetSchema: text('target_schema').notNull(),
  fieldMappings: jsonb('field_mappings').notNull(),
  transformationRules: jsonb('transformation_rules'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
}, (table) => ({
  projectIdx: index('schema_mappings_project_idx').on(table.projectId),
}));

export const schemaMappingsRelations = relations(schemaMappings, ({ one }) => ({
  organization: one(organizations, {
    fields: [schemaMappings.organizationId],
    references: [organizations.id],
  }),
  project: one(projects, {
    fields: [schemaMappings.projectId],
    references: [projects.id],
  }),
}));

export type SchemaMapping = typeof schemaMappings.$inferSelect;
export type NewSchemaMapping = typeof schemaMappings.$inferInsert;

// ============================================================
// DEIDENTIFICATION RULES
// ============================================================
export const deidentificationRules = pgTable('deidentification_rules', {
  id: serial('id').primaryKey(),
  organizationId: integer('organization_id')
    .notNull()
    .references(() => organizations.id, { onDelete: 'cascade' }),
  projectId: integer('project_id')
    .notNull()
    .references(() => projects.id, { onDelete: 'cascade' }),
  ruleName: text('rule_name').notNull(),
  piiType: text('pii_type').notNull(),
  detectionMethod: text('detection_method').notNull(),
  maskingStrategy: text('masking_strategy').notNull(),
  ruleConfig: jsonb('rule_config'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
}, (table) => ({
  projectIdx: index('deidentification_rules_project_idx').on(table.projectId),
}));

export const deidentificationRulesRelations = relations(deidentificationRules, ({ one }) => ({
  organization: one(organizations, {
    fields: [deidentificationRules.organizationId],
    references: [organizations.id],
  }),
  project: one(projects, {
    fields: [deidentificationRules.projectId],
    references: [projects.id],
  }),
}));

export type DeidentificationRule = typeof deidentificationRules.$inferSelect;
export type NewDeidentificationRule = typeof deidentificationRules.$inferInsert;

// ============================================================
// DATASETS
// ============================================================
export const datasets = pgTable('datasets', {
  id: serial('id').primaryKey(),
  organizationId: integer('organization_id')
    .notNull()
    .references(() => organizations.id, { onDelete: 'cascade' }),
  projectId: integer('project_id')
    .notNull()
    .references(() => projects.id, { onDelete: 'cascade' }),
  processingJobId: integer('processing_job_id')
    .notNull()
    .references(() => processingJobs.id, { onDelete: 'restrict' }),
  name: text('name').notNull(),
  format: text('format').notNull(),
  filePath: text('file_path').notNull(),
  recordCount: integer('record_count').notNull(),
  metadata: jsonb('metadata'),
  deletedAt: timestamp('deleted_at'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
}, (table) => ({
  projectIdx: index('datasets_project_idx').on(table.projectId),
  processingJobIdx: index('datasets_processing_job_idx').on(table.processingJobId),
}));

export const datasetsRelations = relations(datasets, ({ one }) => ({
  organization: one(organizations, {
    fields: [datasets.organizationId],
    references: [organizations.id],
  }),
  project: one(projects, {
    fields: [datasets.projectId],
    references: [projects.id],
  }),
  processingJob: one(processingJobs, {
    fields: [datasets.processingJobId],
    references: [processingJobs.id],
  }),
}));

export type Dataset = typeof datasets.$inferSelect;
export type NewDataset = typeof datasets.$inferInsert;
