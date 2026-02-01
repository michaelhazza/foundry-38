export interface User {
  id: number;
  organizationId: number;
  email: string;
  name: string | null;
  role: string;
  emailVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Organization {
  id: number;
  name: string;
  subscriptionTier: string;
  createdAt: string;
  updatedAt: string;
}

export interface Project {
  id: number;
  organizationId: number;
  ownerId: number;
  name: string;
  description: string | null;
  targetSchema: string;
  createdAt: string;
  updatedAt: string;
}

export interface DataSource {
  id: number;
  organizationId: number;
  projectId: number;
  name: string;
  type: string;
  filePath: string | null;
  status: string;
  recordCount: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface ProcessingJob {
  id: number;
  organizationId: number;
  dataSourceId: number;
  type: string;
  status: string;
  processedRecords: number;
  failedRecords: number;
  errorMessage: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SchemaMapping {
  id: number;
  organizationId: number;
  projectId: number;
  sourceSchema: string;
  targetSchema: string;
  fieldMappings: unknown;
  transformationRules: unknown;
  createdAt: string;
  updatedAt: string;
}

export interface DeidentificationRule {
  id: number;
  organizationId: number;
  projectId: number;
  ruleName: string;
  piiType: string;
  detectionMethod: string;
  maskingStrategy: string;
  ruleConfig: unknown;
  createdAt: string;
  updatedAt: string;
}

export interface Dataset {
  id: number;
  organizationId: number;
  projectId: number;
  processingJobId: number;
  name: string;
  format: string;
  filePath: string;
  recordCount: number;
  metadata: unknown;
  createdAt: string;
  updatedAt: string;
}

export interface DashboardStats {
  projectCount: number;
  dataSourceCount: number;
  processingJobCount: number;
  datasetCount: number;
}

export interface AuthResponse {
  data: {
    user: User;
    accessToken: string;
    refreshToken: string;
  };
  meta: { timestamp: string };
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    pageSize: number;
    totalPages: number;
    totalItems: number;
  };
  meta: { timestamp: string };
}

export interface ApiResponse<T> {
  data: T;
  meta: { timestamp: string };
}
