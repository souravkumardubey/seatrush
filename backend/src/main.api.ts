import { createHttpApp } from './core/bootstrap.js';
import { APP_CONFIG, type Env } from './core/config/env.js';
import { ApiModule } from './api.module.js';

const PROBE_ROUTES = ['healthz', 'readyz', 'metrics'];

async function bootstrap(): Promise<void> {
  const app = await createHttpApp(ApiModule);
  const config = app.get<Env>(APP_CONFIG);

  app.setGlobalPrefix('v1', { exclude: PROBE_ROUTES });
  app.enableCors({ origin: config.CORS_ORIGINS, credentials: true });

  await app.listen(config.API_PORT, '0.0.0.0');
}

void bootstrap();
