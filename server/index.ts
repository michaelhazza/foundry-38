import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import path from 'path';
import { fileURLToPath } from 'url';
import { generalLimiter } from './middleware/rateLimiter.js';
import { errorHandler } from './middleware/errorHandler.js';
import { authRoutes } from './routes/auth.routes.js';
import { usersRoutes } from './routes/users.routes.js';
import { projectsRoutes } from './routes/projects.routes.js';
import { dataSourcesRoutes } from './routes/dataSources.routes.js';
import { processingJobsRoutes } from './routes/processingJobs.routes.js';
import { schemaMappingsRoutes } from './routes/schemaMappings.routes.js';
import { deidentificationRulesRoutes } from './routes/deidentificationRules.routes.js';
import { datasetsRoutes } from './routes/datasets.routes.js';
import { organizationsRoutes } from './routes/organizations.routes.js';
import { dashboardRoutes } from './routes/dashboard.routes.js';
import { pool } from './db/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

app.use(helmet());
app.use(cors({
  origin: process.env.APP_URL,
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(generalLimiter);

// Health endpoint
app.get('/api/health', async (_req, res) => {
  let dbStatus = 'disconnected';
  try {
    const client = await pool.connect();
    client.release();
    dbStatus = 'connected';
  } catch {
    dbStatus = 'disconnected';
  }

  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    database: dbStatus,
    version: '1.0.0',
  });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/projects', projectsRoutes);
app.use('/api/organizations', organizationsRoutes);
app.use('/api/dashboard', dashboardRoutes);

// Nested routes under projects
app.use('/api/projects', dataSourcesRoutes);
app.use('/api/projects', processingJobsRoutes);
app.use('/api/projects', schemaMappingsRoutes);
app.use('/api/projects', deidentificationRulesRoutes);
app.use('/api/projects', datasetsRoutes);

// Serve static files in production
if (process.env.NODE_ENV === 'production') {
  const clientPath = path.join(__dirname, '../client');
  app.use(express.static(clientPath));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(clientPath, 'index.html'));
  });
}

// Error handler (must be last)
app.use(errorHandler);

const port = parseInt(process.env.PORT || '5000', 10);
const host = process.env.NODE_ENV === 'production' ? '0.0.0.0' : '127.0.0.1';

app.listen(port, host, () => {
  console.log(`Server listening on ${host}:${port}`); // @allow-console
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`); // @allow-console
});

export default app;
