import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { ApiModule } from './api.module.js';
import { createHttpApp } from './core/bootstrap.js';
import { APP_CONFIG, type Env } from './core/config/env.js';

const PROBE_ROUTES = ['healthz', 'readyz', 'metrics'];

export async function createApiApp(): Promise<NestFastifyApplication> {
  const app = await createHttpApp(ApiModule);
  const config = app.get<Env>(APP_CONFIG);

  app.setGlobalPrefix('v1', { exclude: PROBE_ROUTES });
  app.enableCors({ origin: config.CORS_ORIGINS, credentials: true });

  return app;
}
